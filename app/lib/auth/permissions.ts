export type Role =
 | 'owner'
 | 'admin'
 | 'coach'
 | 'physio'
 | 'analyst'
 | 'staff'

export const permissions = {

 extend_license: ['owner','admin'],

 approve_staff: ['owner','admin'],

 create_staff: ['owner','admin'],

 approve_device: ['owner','admin'],

 manage_devices: ['owner','admin'],

 manage_athletes: [
  'owner',
  'admin',
  'coach'
 ],

 view_analytics: [
  'owner',
  'admin',
  'coach',
  'analyst'
 ]

}

/* ================= CHECK ================= */

export function can(
 role:Role,
 action:keyof typeof permissions
){
 return permissions[action]
  .includes(role)
}