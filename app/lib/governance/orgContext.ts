export type OrgType =
  | 'club'
  | 'clinic'
  | 'hospital'
  | 'academy'
  | 'performance'

export type OrgContext = {
  name: string
  type: OrgType
  adminId: string | null
  adminEmail: string | null
  expiry: string | null
}

export function getOrgContext(): OrgContext {
  if (typeof window === 'undefined') {
    return {
      name: '',
      type: 'club',
      adminId: null,
      adminEmail: null,
      expiry: null,
    }
  }

  return {
    name: localStorage.getItem('tt_club_name') || '',
    type: (localStorage.getItem('tt_org_type') as OrgType) || 'club',
    adminId: localStorage.getItem('tt_admin_id'),
    adminEmail: localStorage.getItem('tt_admin_email'),
    expiry: localStorage.getItem('tt_expiry'),
  }
}
