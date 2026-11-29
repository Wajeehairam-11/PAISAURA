import { useContext } from 'react'
import { TransactionContext } from './TransactionContextValue'

export function useTransactions() {
  return useContext(TransactionContext)
}