const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Business = require('./models/Business');

// Load .env if it exists
if (fs.existsSync(path.join(__dirname, '.env'))) {
  require('dotenv').config();
}

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://funfinder:123456.@funfinder.3qg4us7.mongodb.net/funfinder-cms?retryWrites=true&w=majority';

// Real business data from user
const sampleBusinesses = [
  {
    business_name: 'Rafting',
    location: 'Fasanauri',
    contact_info_name: 'მალხაზი',
    contact_info_number: '599 55 24 51',
    contact_info_mail: 'makhotavadze@gmail.com',
    contact_info_web: '',
    owner_contact_name: 'იკა',
    status: 'Complete',
    notes: '',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Jeep Tour',
    location: 'Kaxeti',
    contact_info_name: '?',
    contact_info_number: '551 33 14 23',
    contact_info_mail: '',
    contact_info_web: '',
    owner_contact_name: 'დასარეკია',
    status: 'Complete',
    notes: '',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Small Car Tour',
    location: 'Signagi',
    contact_info_name: '?',
    contact_info_number: '598 48 91 44',
    contact_info_mail: '',
    contact_info_web: '',
    owner_contact_name: 'დასარეკია',
    status: 'In Progress',
    notes: '',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Boat Trip',
    location: 'Machakhela',
    contact_info_name: '?',
    contact_info_number: '555 50 16 42',
    contact_info_mail: '',
    contact_info_web: '',
    owner_contact_name: 'დასარეკია',
    status: 'Not Started',
    notes: '',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Boat Trip',
    location: 'Machakhela',
    contact_info_name: '?',
    contact_info_number: '555 78 02 21',
    contact_info_mail: '',
    contact_info_web: '',
    owner_contact_name: 'დასარეკია',
    status: 'Not Started',
    notes: '',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Paraplan',
    location: 'Tbilisi',
    contact_info_name: 'თორნიკე',
    contact_info_number: '555 15 55 73',
    contact_info_mail: 'jariashvilitornike@gmail.com',
    contact_info_web: '',
    owner_contact_name: 'იკა',
    status: 'Not Started',
    notes: 'Boat and Jeep Transfer Included',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Escape Room',
    location: 'Tbilisi',
    contact_info_name: '',
    contact_info_number: '557 90 21 80',
    contact_info_mail: '',
    contact_info_web: '',
    owner_contact_name: 'დასარეკია',
    status: 'Not Started',
    notes: 'Pre Order Required',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Whater Sports',
    location: 'Batumi',
    contact_info_name: 'Insta: batumi_water_sports',
    contact_info_number: '',
    contact_info_mail: 'omamamu@gmail.com',
    contact_info_web: '',
    owner_contact_name: 'დასარეკია',
    status: 'Not Started',
    notes: 'Boat Ride, Whater Scooter, Fishing',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Archery',
    location: 'Batumi',
    contact_info_name: 'Insta: batumi_archery',
    contact_info_number: '',
    contact_info_mail: '',
    contact_info_web: '',
    owner_contact_name: 'დასარეკია',
    status: 'Not Started',
    notes: '',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Lisi Lemans',
    location: 'Tbilisi',
    contact_info_name: '599 52 73 73',
    contact_info_number: '599 52 73 73',
    contact_info_mail: '',
    contact_info_web: 'lisilemans.ge',
    owner_contact_name: 'ბექა',
    status: 'In Progress',
    notes: 'მულტი აქტიობები აქვთ მოგვიანებით ვურეკავთ',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Omari Game',
    location: '',
    contact_info_name: '',
    contact_info_number: '593 12 99 20',
    contact_info_mail: '',
    contact_info_web: '',
    owner_contact_name: 'დასარეკია',
    status: 'Not Started',
    notes: '',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Paragliding',
    location: 'Multiple Loc.',
    contact_info_name: 'Insta: georgianparagliding',
    contact_info_number: '',
    contact_info_mail: '',
    contact_info_web: '',
    owner_contact_name: 'დასარეკია',
    status: 'Not Started',
    notes: '',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'offroad Carting',
    location: 'Tbilisi',
    contact_info_name: 'FB: offroad karting / ოფროუდ კარტინგი',
    contact_info_number: '',
    contact_info_mail: '',
    contact_info_web: '',
    owner_contact_name: 'დასარეკია',
    status: 'Not Started',
    notes: 'BUGGY on Karting trek',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Tobbogan',
    location: 'Bakuriani',
    contact_info_name: '',
    contact_info_number: '597 77 22 19',
    contact_info_mail: 'info@mta.ski',
    contact_info_web: '',
    owner_contact_name: 'დასარეკია',
    status: 'Not Started',
    notes: 'M.T.A mountain trails agency',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Water Sports',
    location: 'Bakuriani',
    contact_info_name: 'Insta: adventure_georgia_eu',
    contact_info_number: '',
    contact_info_mail: '',
    contact_info_web: 'adventuregeorgia.co.za',
    owner_contact_name: 'დასარეკია',
    status: 'Not Started',
    notes: 'offers multiple type of winter activities',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Bicycle',
    location: 'Multiple Loc.',
    contact_info_name: 'Insta: caucasus_cycling_network',
    contact_info_number: '',
    contact_info_mail: '',
    contact_info_web: '',
    owner_contact_name: 'დასარეკია',
    status: 'Not Started',
    notes: 'official partners: embassy of Norway, embassy of Netherlands',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Catskiing',
    location: 'Svaneti',
    contact_info_name: 'Insta: freeride.tours.georgia',
    contact_info_number: '',
    contact_info_mail: '',
    contact_info_web: '',
    owner_contact_name: 'დასარეკია',
    status: 'Not Started',
    notes: 'გაუვალ ადგილებში ტური. ვერტმფრენი, ცეპიანი ტრანსპორტი',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Skiing and Snowboarding Gear Rental / Selling',
    location: 'All Winter Destinations',
    contact_info_name: 'oge.ge.shop',
    contact_info_number: '',
    contact_info_mail: '',
    contact_info_web: 'oge.ge.shop',
    owner_contact_name: 'დასარეკია',
    status: 'Not Started',
    notes: 'Outdoor & Adventure Gear',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Horse Riding',
    location: 'Tbilisi',
    contact_info_name: '',
    contact_info_number: '557 59 49 58',
    contact_info_mail: '',
    contact_info_web: '',
    owner_contact_name: 'Horse Riding Club / საცხენოსნო კლუბი',
    status: 'Not Started',
    notes: 'Pre Order Required',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'Drift Rent',
    location: 'Tbilisi',
    contact_info_name: '',
    contact_info_number: '',
    contact_info_mail: '',
    contact_info_web: '',
    owner_contact_name: 'იკა',
    status: 'Not Started',
    notes: 'მოგვიანებით ვურეკავთ',
    contact_date: null,
    future_contact_date: null
  },
  {
    business_name: 'ჯომარდობა',
    location: 'ყველა რეგიონში',
    contact_info_name: 'გიორგი',
    contact_info_number: '555595952',
    contact_info_mail: '',
    contact_info_web: 'jomardoba.ge',
    owner_contact_name: 'ბექა',
    status: 'In Progress',
    notes: 'დავუკავშირდეთ',
    contact_date: null,
    future_contact_date: null
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing businesses
    await Business.deleteMany({});
    console.log('Cleared existing businesses');

    // Insert sample businesses
    const businesses = await Business.insertMany(sampleBusinesses);
    console.log(`Successfully seeded ${businesses.length} businesses`);

    // Display summary
    console.log('\nSeeded businesses:');
    businesses.forEach((business, index) => {
      console.log(`${index + 1}. ${business.business_name} - ${business.location || 'No location'} (${business.status})`);
    });

    console.log('\nSeed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

// Run seed function
seedDatabase();
