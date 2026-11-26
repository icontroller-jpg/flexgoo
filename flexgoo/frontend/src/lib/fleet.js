export const STATUS = ['Booked', 'Picked up', 'On the way', 'Delivered']

export const money = (n) => {
  const v = Number(n) || 0
  return '$' + (Number.isInteger(v) ? v : v.toFixed(2))
}

export const ridersFor = (riders, vehicle) => riders.filter((r) => r.vehicle === vehicle)

export const openJobs = (orders, riderId) =>
  orders.filter((o) => o.rider === riderId && o.status < 3).length

export const bestRider = (orders, riders, vehicle) =>
  ridersFor(riders, vehicle).sort((a, b) => openJobs(orders, a.id) - openJobs(orders, b.id))[0]

// cash a rider has collected that dispatch has not yet received
export const cashHeld = (orders, riderId) =>
  orders
    .filter((o) => o.rider === riderId && Number(o.got) > 0 && !o.banked)
    .reduce((sum, o) => sum + Number(o.got), 0)
