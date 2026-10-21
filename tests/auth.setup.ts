import { test as setup } from '@playwright/test'
import user from '../.auth/user.json'
import fs from 'fs'

const authFile = '.auth/user.json'

setup('Authentication', async ({ request }) => {
    // await page.goto('https://conduit.bondaracademy.com/')
    // await page.getByText('Sign in').click()
    // await page.getByRole('textbox', { name: "Email" }).fill('punk@xyz.com')
    // await page.getByRole('textbox', { name: "Password" }).fill('punk1987')
    // await page.getByRole('button').click()
    // await page.waitForResponse('https://conduit-api.bondaracademy.com/api/tags') // Tutor variant after await page.getByRole('button').click() command

    // await page.context().storageState({ path: authFile })

    const response = await request.post('https://conduit-api.bondaracademy.com/api/users/login', {
        data: {
            "user": {
                "email": "punk@xyz.com",
                "password": "punk1987"
            }
        }
    })
    const responseBody = await response.json()
    const accessToken = responseBody.user.token
    user.origins[0].localStorage[0].value = accessToken
    fs.writeFileSync(authFile, JSON.stringify(user))
    
    process.env['ACCESS_TOKEN'] = accessToken
})