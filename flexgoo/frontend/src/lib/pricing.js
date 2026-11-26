export const ZIG_RATE = 26.5 // placeholder, set your real rate

export const VEHICLES = {
  scooter: { label: 'Electric scooter', note: 'FlexGoo Bikes · parcels up to 20 kg', fee: 3 },
  trike: { label: '3-wheeler', note: 'FlexGoo Cargo · heavy goods', fee: 12 },
}

export const feeFor = (vehicle) => VEHICLES[vehicle].fee
export const toZig = (usd) => Math.round(usd * ZIG_RATE)