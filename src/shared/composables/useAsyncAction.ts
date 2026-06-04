import { ref } from 'vue'

export function useAsyncAction<TArgs extends unknown[], TResult>(
  action: (...args: TArgs) => Promise<TResult>,
) {
  const loading = ref(false)

  async function run(...args: TArgs) {
    loading.value = true

    try {
      return await action(...args)
    }
    finally {
      loading.value = false
    }
  }

  return {
    loading,
    run,
  }
}
