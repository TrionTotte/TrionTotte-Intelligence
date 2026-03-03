let ORG_ID: string | null = null

export function setOrgRuntime(id: string) {
  ORG_ID = id
}

export function getOrgRuntime() {
  return ORG_ID
}