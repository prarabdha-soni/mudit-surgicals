/* Shop details. Anything left empty stays hidden on the site. */
const SHOP = {
  name: 'Mudit Surgicals',
  phone: '9636383475',      // turns on every call button
  whatsapp: '9636383475',   // orders and customer details arrive here
  /* TODO: replace these examples with the real details, then put them in the quotes below.
       address:    'Shop 4, Main Road, Talwandi, Kota 324005'
       licence:    as printed on the drug licence or MD-42 certificate
       gstin:      '08ABCDE1234F1Z5'   (15 characters, Rajasthan starts with 08)
       complaints: 'Mudit Soni, 9636383475'   (name and number)              */
  address: '',
  licence: '',              // drug licence or MD-42 number
  gstin: '',
  complaints: '',           // name and number for customer complaints
  cutoff: 17,               // orders before this hour go out the same day (24-hour clock, Kota time)
  delivery: 0,              // delivery charge in rupees
  areas: ['Anantpura','Bhimganjmandi','Borkhera','Dadabari','Gumanpura','Indra Vihar','Jawahar Nagar','Keshavpura','Kunhari','Landmark City',
          'Mahaveer Nagar','Nayapura','R K Puram','Rajeev Gandhi Nagar','Rampura','Rangbari','Shrinathpuram','Station Road','Talwandi','Vigyan Nagar']
};
