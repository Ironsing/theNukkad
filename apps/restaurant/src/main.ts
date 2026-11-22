import { mount } from 'svelte'
import { Capacitor } from '@capacitor/core'
import {
  configureCodeDelivery,
  enableRedirectsOnAuthChanges,
} from '@thenukkad/core'
import { syncClock, theme } from '@thenukkad/ui'
import './app.css'
import App from './App.svelte'

const guarded = [
  '/',
  '/home',
  '/orders',
  '/preorders',
  '/menu',
  '/account',
  '/profile',
  '/setup',
  '/password',
  '/reset-password',
]

enableRedirectsOnAuthChanges({
  home: '/home',
  resetPassword: '/reset-password',
  signedOutRedirects: Object.fromEntries(guarded.map((route) => [route, '/login'])),
})

configureCodeDelivery(Capacitor.isNativePlatform() ? 'manual' : 'link')

theme.apply()
void syncClock()

const app = mount(App, {
  target: document.getElementById('app')!,
})

export default app
