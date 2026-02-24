export function getDeviceId() {
  let id = localStorage.getItem('tt_device_id')

  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem('tt_device_id', id)
  }

  return id
}
