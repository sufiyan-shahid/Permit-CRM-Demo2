import { useEffect } from 'react'
import { useStore, parseRoute } from './store'
import Landing from './screens/Landing'
import Layout from './components/Layout'
import ContractorHome from './screens/contractor/ContractorHome'
import PermitDetail from './screens/contractor/PermitDetail'
import Wizard from './screens/contractor/Wizard'
import ReviewerHome from './screens/reviewer/ReviewerHome'
import CaseReview from './screens/reviewer/CaseReview'
import { Toasts } from './components/ui'

export default function App() {
  const route = useStore((s) => s.route)
  const role = useStore((s) => s.role)

  useEffect(() => {
    const onHash = () => {
      const route = parseRoute()
      const state = { route }
      if (useStore.getState().role === 'landing' && route.page !== 'landing') {
        state.role = route.page.startsWith('contractor') ? 'contractor' : 'reviewer'
      }
      useStore.setState(state)
    }
    window.addEventListener('hashchange', onHash)
    onHash()
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (role === 'landing' || route.page === 'landing') return <Landing />

  const allowed = role === 'contractor' ? ['contractorHome', 'contractorNew', 'contractorDetail'] : ['reviewerHome', 'reviewerCase']
  const page = allowed.includes(route.page) ? route.page : role === 'contractor' ? 'contractorHome' : 'reviewerHome'

  return (
    <Layout>
      {role === 'contractor' ? (
        page === 'contractorNew' ? (
          <Wizard permitId={route.id} />
        ) : page === 'contractorDetail' ? (
          <PermitDetail id={route.id} />
        ) : (
          <ContractorHome />
        )
      ) : page === 'reviewerCase' ? (
        <CaseReview id={route.id} />
      ) : (
        <ReviewerHome />
      )}
      <Toasts />
    </Layout>
  )
}
