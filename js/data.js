/* Slot catalogue and demo settings. Edit this file to change retailers, prices or dates. */
window.AV = window.AV || {};
AV.BUDGET = 30000;
AV.TODAY = '2027-10-12'; // the demo's "today"

AV.SLOTS = [
  { id: 'a-web', retailer: 'Retailer A', channel: 'Website', placement: 'Website Banner', price: 12000, start: '2027-10-15', end: '2027-10-31', detail: 'Homepage Hero Leaderboard (1440×320)' },
  { id: 'b-app', retailer: 'Retailer B', channel: 'Mobile App', placement: 'App Carousel', price: 10000, start: '2027-10-15', end: '2027-10-31', detail: 'Mobile App Home Slide #2' },
  { id: 'c-store', retailer: 'Retailer C', channel: 'In-Store', placement: 'In-Store Display', price: 8000, start: '2027-10-18', end: '2027-10-31', detail: 'Checkout aisle end-cap display' },
  { id: 'd-app', retailer: 'Retailer D', channel: 'Mobile App', placement: 'App Banner', price: 7000, start: '2027-10-16', end: '2027-10-30', detail: 'Mobile app banner placement' },
  { id: 'e-web', retailer: 'Retailer E', channel: 'Website', placement: 'Website Promotion', price: 9000, start: '2027-10-15', end: '2027-10-29', detail: 'Website promotion placement' },
  { id: 'd-store', retailer: 'Retailer D', channel: 'In-Store', placement: 'In-Store Display', price: 8000, start: '2027-10-18', end: '2027-10-31', detail: 'High-footfall checkout aisle end-cap display across 14 flagship stores' },
  { id: 'e-store', retailer: 'Retailer E', channel: 'In-Store', placement: 'In-Store Display', price: 7000, start: '2027-10-18', end: '2027-10-31', detail: 'Digital signage kiosk near beauty & personal care aisles across 10 metro stores' }
];

/* Sample contacts. Replace with real ones. */
AV.CONTACTS = {
  'Retailer A': { name: 'Ananya Sharma', email: 'ananya.sharma@retailera.in' },
  'Retailer B': { name: 'Rohit Verma', email: 'rohit.verma@retailerb.in' },
  'Retailer C': { name: 'Priya Menon', email: 'priya.menon@retailerc.in' },
  'Retailer D': { name: 'Partnerships team', email: 'partnerships@retailerd.example' },
  'Retailer E': { name: 'Partnerships team', email: 'partnerships@retailere.example' }
};
