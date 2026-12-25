import { createContext, useContext } from 'react'

export const DownloadCardContext = createContext({ open: () => {} })

export function useDownloadCard() {
  return useContext(DownloadCardContext)
}
