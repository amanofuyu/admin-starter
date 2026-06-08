import { createApp } from 'vue'
import { createPinia } from 'pinia'

import { router } from '@/app/router'
import { registerMocks } from '@/features/register-mocks'
import { setMockRouteRegistrar } from '@/shared/api/adapters/mock-adapter'
import App from './App.vue'
import './style.css'

setMockRouteRegistrar(registerMocks)

createApp(App).use(createPinia()).use(router).mount('#app')
