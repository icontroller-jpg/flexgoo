const steps = (pickup, dropoff) => [
  ['Book', pickup],
  ['Track', 'Follow the delivery from the Track delivery page.'],
  ['Receive', dropoff],
]

// Product format: { id: unique text, name: text, price: US cents }
export const services = [
  {
    slug: 'food-groceries',
    name: 'Food & groceries',
    icon: 'food',
    summary: 'Delivery from restaurants and grocery stores, plus everyday essentials.',
    businesses: [
      { slug: 'chicken-inn', name: 'Chicken Inn', type: 'Fast food', products: [
        // From a Chicken Inn website banner: confirm prices before publishing
        { id: 'value-burger-chips', name: 'Value Burger & Chips', price: 250 },
        { id: 'spicy-wings-chips', name: '4 Spicy Wings & Chips', price: 300 },
        { id: 'bites-small', name: 'Chicken Bites (small)', price: 250 },
        { id: 'bites-large', name: 'Chicken Bites (large)', price: 300 },
      ] },
      { slug: 'steers', name: 'Steers', type: 'Burgers and grills', products: [] },
      { slug: 'pizza-inn', name: 'Pizza Inn', type: 'Pizza', products: [] },
      { slug: 'nandos', name: "Nando's", type: 'Chicken', products: [] },
      { slug: 'creamy-inn', name: 'Creamy Inn', type: 'Ice cream', products: [] },
      { slug: 'tm-pick-n-pay', name: 'TM Pick n Pay', type: 'Supermarket', products: [] },
      { slug: 'ok', name: 'OK', type: 'Supermarket', products: [] },
    ],
    items: ['Restaurant orders', 'Groceries', 'Household essentials'],
    steps: steps('Enter where to collect the order and where to take it.', 'The rider hands over the order at your door.'),
  },
  {
    slug: 'medicine-pharmacy',
    name: 'Medicine & pharmacy',
    icon: 'medicine',
    summary: 'Delivery from pharmacies and health product suppliers.',
    businesses: [
      { slug: 'greenwood-pharmacy', name: 'Greenwood Pharmacy', type: 'Pharmacy', products: [] },
      { slug: 'qv-pharmacy', name: 'QV Pharmacy', type: 'Pharmacy', products: [] },
    ],
    items: ['Pharmacy orders', 'Health products', 'Personal care items'],
    steps: steps('Enter the pharmacy and the delivery address.', 'The rider hands over the package at your door.'),
  },
  {
    slug: 'retail-ecommerce',
    name: 'Retail & e-commerce',
    icon: 'retail',
    summary: 'Delivery for retailers and online stores.',
    businesses: [
      { slug: 'edgars', name: 'Edgars', type: 'Clothing', products: [] },
      { slug: 'electrosales', name: 'Electrosales', type: 'Electrical and hardware', products: [] },
      { slug: 'halsteds', name: 'Halsteds', type: 'Hardware', products: [] },
      { slug: 'tv-sales-and-home', name: 'TV Sales & Home', type: 'Furniture and appliances', products: [] },
    ],
    items: ['Shop purchases', 'Online store orders', 'Customer returns'],
    steps: steps('Enter the store and the customer address.', 'The customer receives the order.'),
  },
  {
    slug: 'parcel-delivery',
    name: 'Parcel delivery',
    icon: 'send',
    summary: 'Send and receive packages.',
    items: ['Documents', 'Small parcels', 'Gifts'],
    steps: steps('Enter the pickup and drop-off addresses.', 'The recipient receives the parcel.'),
  },
]