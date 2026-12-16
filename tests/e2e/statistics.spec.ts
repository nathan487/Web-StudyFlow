import { expect, test } from '@playwright/test'

test('日趋势累加、周期切换、时长校验、刷新与确认删除', async ({ page }) => {
  await page.goto('/#/statistics')
  const total = page.locator('.stats-period strong')
  await expect(page.locator('.stats-metrics strong')).toHaveText(['2', '1', '1', '50%'])
  await expect(total).toHaveText('0')
  const add = page.getByRole('button', { name: '记录学习' })
  const save = page.getByRole('button', { name: '保存记录' })
  const minutes = page.getByRole('spinbutton')
  await add.click()
  await minutes.fill('0')
  await save.click()
  await expect(page.getByText('请输入 1 到 1440 之间的整数分钟')).toBeVisible()
  await minutes.fill('15')
  await page.getByRole('combobox', { name: '关联课程' }).click()
  await page.locator('.ant-select-item-option-content').filter({ hasText: 'Web 编程' }).click()
  await page.getByLabel('备注').fill('课堂练习')
  await save.click()
  await expect(total).toHaveText('15')
  await expect(page.locator('.stats-records li')).toContainText('Web 编程')
  await add.click()
  await minutes.fill('30')
  await save.click()
  await expect(total).toHaveText('45')
  await page.getByText('30 天', { exact: true }).click()
  const chart = page.locator('.stats-chart')
  await expect(chart).toHaveAttribute('aria-label', /共 45 分钟/)
  expect((await chart.getAttribute('aria-label'))?.split('，')).toHaveLength(30)
  await expect(chart.locator('svg')).toBeVisible()
  await page.reload()
  await expect(total).toHaveText('45')
  await page.setViewportSize({ width: 375, height: 812 })
  const entry = page.locator('.stats-records li').filter({ hasText: '课堂练习' })
  await entry.getByRole('button', { name: /删\s*除/ }).click()
  await page.getByRole('button', { name: /取\s*消/ }).click()
  await expect(total).toHaveText('45')
  await entry.getByRole('button', { name: /删\s*除/ }).click()
  await page.getByRole('button', { name: '确认删除' }).click()
  await expect(total).toHaveText('30')
  await expect(entry).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
})

// 任务管理页由成员 A 接入。通过真实 Mock API 变更源数据，不预写任何统计结果。
test('任务接口联调，新增、完成和恢复后页面重新计算', async ({ page }) => {
  await page.goto('/#/statistics')
  const values = page.locator('.stats-metrics strong')
  await expect(values).toHaveText(['2', '1', '1', '50%'])
  const apiPath = '/src/storage/mockApi.ts'
  const id = await page.evaluate(async (path) => {
    const api = await import(path)
    const course = await api.createCourse({ name: '算法' })
    const task = await api.createTask({
      title: '排序',
      courseId: course.id,
      status: 'todo',
      priority: 'high',
    })
    return task.id
  }, apiPath)
  await page.reload()
  await expect(values).toHaveText(['3', '1', '2', '33.3%'])
  for (const [done, todo, rate] of [
    ['2', '1', '66.7%'],
    ['1', '2', '33.3%'],
  ]) {
    await page.evaluate(async ({ path, id }) => (await import(path)).toggleTask(id), {
      path: apiPath,
      id,
    })
    await page.reload()
    await expect(values).toHaveText(['3', done, todo, rate])
    const row = page.locator('.stats-courses li').filter({ hasText: '算法' })
    await expect(row).toContainText(done === '2' ? '1 / 1 项' : '0 / 1 项')
  }
})
