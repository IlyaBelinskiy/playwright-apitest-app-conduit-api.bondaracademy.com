import { test, expect, request } from '@playwright/test'
import tags from '../test-data/tags.json'

test.beforeEach(async ({ page }) => {
  await page.route('*/**/api/tags', async route => {
    await route.fulfill({
      body: JSON.stringify(tags)
    })
  })

  await page.goto('https://conduit.bondaracademy.com/')
})

test('has title', async ({ page }) => {
  page.route('*/**/api/articles*', async route => {
    const response = await route.fetch()
    const responseBody = await response.json()
    responseBody.articles[0].title = "This is a MOCK test title"
    responseBody.articles[0].description = "This is a MOCK test description"

    await route.fulfill({
      body: JSON.stringify(responseBody)
    })
  })

  await page.waitForResponse('https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0') // Adding by me for decreasing flakiness
  await page.getByText('Global Feed').click()
  await expect(page.locator('.navbar-brand')).toHaveText('conduit')
  // await page.waitForTimeout(1000) // The first variant of solving the problem with tags (below). Using this variant only for debugging purposes
  await expect(page.locator('.tag-list a')).toContainText(['automation', 'playwright']) // The second variant (preferred) of solving the problem with tags (below)
  await expect(page.locator('app-article-list h1').first()).toContainText('This is a MOCK test title') // The first variant (preffered) of solving the problem with articles (below)
  await expect(page.locator('app-article-list p').first()).toContainText('This is a MOCK test description') // The first variant (preffered) of solving the problem with articles (below)
  // await page.waitForTimeout(1000) // The second variant of solving the problem with articles (below). Using this variant only for debugging purposes
})

test('Delete article', async ({ page, request }) => {
  const articleResponse = await request.post('https://conduit-api.bondaracademy.com/api/articles/', {
    data: {
      "article": {
        "title": "This is a test title",
        "description": "This is a test description",
        "body": "This is a test body",
        "tagList": []
      }
    }
  })
  expect(articleResponse.status()).toEqual(201)

  await page.getByText('Global Feed').click()
  await page.getByText('This is a test title').click()
  await page.getByRole('button', { name: "Delete Article" }).first().click()
  await page.getByText('Global Feed').click()

  await expect(page.locator('app-article-list h1').first()).not.toContainText('This is a test title')
})

test('Create article', async ({ page, request }) => {
  await page.getByText('New Article').click()
  await page.getByRole('textbox', { name: 'Article Title' }).fill('Playwright is awesome')
  await page.getByRole('textbox', { name: 'What\'s this article about?' }).fill('About the Playwright')
  await page.getByRole('textbox', { name: 'Write your article (in markdown)' }).fill('We like to use Playwright for automation')
  const articleResponsePromise = page.waitForResponse('https://conduit-api.bondaracademy.com/api/articles/') // Recommended variant from Playwright docs: https://playwright.dev/docs/api/class-page#page-wait-for-response
  await page.getByRole('button').click() // Extra settings for button locator: , { name: 'Publish Article' }
  const articleResponse = await articleResponsePromise
  const articleResponseBody = await articleResponse.json()
  const slugId = articleResponseBody.article.slug

  // const articleResponse = await page.waitForResponse('https://conduit-api.bondaracademy.com/api/articles/') // Tutor variant after await page.getByRole('button').click() command
  // const articleResponseBody = await articleResponse.json()
  // const slugId = articleResponseBody.article.slug

  await expect(page.locator('app-article-page h1')).toContainText('Playwright is awesome')
  await page.getByText('Home').click()
  // await page.getByText('Global Feed').click()
  await expect(page.locator('app-article-list h1').first()).toContainText('Playwright is awesome')

  const deleteArticleResponse = await request.delete(`https://conduit-api.bondaracademy.com/api/articles/${slugId}`)
  expect(deleteArticleResponse.status()).toEqual(204)
})

// 1. Problem with tags
// Okay, I think I have found out what is the problem..
// It looks like this scenario is too short, so the Playwright don't have enough time to react, properly display the mock in the browser before the scenario ends.
// If you add at the end of the script await page.waitForTimeout(500), this delay of half a second will be engough to reflect the mocked tags in the browser.
// I think why old URL worked for you because the old API is slower than the new one, application load is slower as well. Maybe it was the reason.
// When I was trying to use old URLs, I was able to recreate your situation as well. But once I have added a little delay to the end of the script - it worked as expected.

// 2. Problem with articles
// It's because Playwright stopped test execution once the single line of code in the test was completed, but the mock was not initialized yet.
// When you add a Locator Assertion, Playwright waits for the assertion to complete, so the mock is properly initialized, passed to the page, the assertion is validated, and then the test stops.
// It is the flow of the test, but what happens in the framework background during that time.
// Framework initilized -> test starts -> beforeEach executes initilizing mock and launching the browser -> page loads, and test waits for assertion to complete as defined in the test -> once header of the page loaded, it means test is completed so Playwright shuts down everything, including mock server that didn't get API response because everything happened very fast -> the rest of the page load by itself, but since Playwright was shut off by this time, mock is not displayed
