import { useMemo, useState } from 'react'
import { useMount } from './useMount'

function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
): T & { cancel: () => void } {
  let timeout: ReturnType<typeof setTimeout>
  const debounced = function (this: any, ...args: any[]) {
    clearTimeout(timeout)
    timeout = setTimeout(() => func.apply(this, args), wait)
  } as T & { cancel: () => void }

  debounced.cancel = () => {
    clearTimeout(timeout)
  }

  return debounced
}

// TODO(mike): Chrome has a maximum of syncs per minute. We should
// probably throttle the setter to avoid hitting that limit.
export function useSync() {
  const [ready, setReady] = useState(false)
  const [value, setValue] = useState<any>({})

  const debouncedSetSync = useMemo(
    () => debounce((sync) => chrome.storage.sync.set(sync), 1000),
    [],
  )

  useMount(() => {
    chrome.storage.sync.get(null, handleLoad)
    chrome.storage.sync.onChanged.addListener(handleOnChanged)
    return () => {
      chrome.storage.sync.onChanged.removeListener(handleOnChanged)
      debouncedSetSync.cancel()
    }
  })

  async function handleOnChanged() {
    const session = await chrome.storage.sync.get()
    setValue(session)
  }

  async function handleLoad(sync) {
    setReady(true)
    setValue(sync)
  }

  function setSync(sync: any) {
    setValue(sync)
    debouncedSetSync(sync)
  }

  return { sync: value, setSync, ready }
}
