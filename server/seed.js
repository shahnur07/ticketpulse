require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Event = require('./models/Event');
const User = require('./models/User');
const Booking = require('./models/Booking');

const seed = async () => {
  if (!process.env.MONGO_URI) {
    console.error('Startup configuration missing. Copy server/.env.example to server/.env and fill in MONGO_URI.');
    process.exit(1);
  }
  try {
    await connectDB();

    const users = [
      {
        name: 'TicketPulse Admin',
        email: 'admin@ticketpulse.com',
        password: 'admin123',
        role: 'admin'
      },
      {
        name: 'Regular User',
        email: 'user@ticketpulse.com',
        password: 'user123',
        role: 'user'
      }
    ];
    for (const userData of users) {
      const exists = await User.exists({ email: userData.email });
      if (!exists) await User.create(userData);
    }

    const base = 'https://images.unsplash.com/';
    const events = [
      {
        title: 'Neon Skyline Live',
        artistOrHost: 'The Midnight Echo',
        category: 'Concert',
        city: 'New York',
        venue: 'Brooklyn Steel',
        eventDate: new Date('2027-03-18T20:00:00Z'),
        price: 89,
        description: 'A vivid night of synth-pop, live visuals, and arena-sized energy.',
        totalSeats: 500,
        availableSeats: 500,
        poster: `${base}photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'Future Stack Summit',
        artistOrHost: 'Tech Leaders Collective',
        category: 'Tech',
        city: 'San Francisco',
        venue: 'Moscone Center',
        eventDate: new Date('2027-04-09T09:00:00Z'),
        price: 149,
        description: 'A practical summit covering AI engineering, cloud systems, and scalable products.',
        totalSeats: 800,
        availableSeats: 800,
        poster: `${base}photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'Laugh Out Loud',
        artistOrHost: 'Maya and Friends',
        category: 'Comedy',
        city: 'Chicago',
        venue: 'The Chicago Theatre',
        eventDate: new Date('2027-02-20T19:30:00Z'),
        price: 45,
        description: 'A fast-paced evening of stand-up from rising comedy stars.',
        totalSeats: 300,
        availableSeats: 300,
        poster: `${base}photo-1527224857830-43a7acc85260?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'The Glass Kingdom',
        artistOrHost: 'National Stage Company',
        category: 'Theater',
        city: 'Boston',
        venue: 'Boston Opera House',
        eventDate: new Date('2027-05-14T18:30:00Z'),
        price: 72,
        description: 'An immersive stage adaptation with an original orchestral score.',
        totalSeats: 450,
        availableSeats: 450,
        poster: `${base}photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'Champions Cup Final',
        artistOrHost: 'City Sports League',
        category: 'Sports',
        city: 'Los Angeles',
        venue: 'LA Memorial Stadium',
        eventDate: new Date('2027-06-28T16:00:00Z'),
        price: 120,
        description: 'The season-deciding championship match under the stadium lights.',
        totalSeats: 1200,
        availableSeats: 1200,
        poster: `${base}photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'Indie Sunset Session',
        artistOrHost: 'Golden Hours',
        category: 'Concert',
        city: 'Austin',
        venue: 'Stubb\'s Amphitheater',
        eventDate: new Date('2027-03-27T19:00:00Z'),
        price: 58,
        description: 'An intimate outdoor indie showcase with a Texas sunset backdrop.',
        totalSeats: 220,
        availableSeats: 3,
        poster: `${base}photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'AI Builders Workshop',
        artistOrHost: 'Dr. Elena Park',
        category: 'Tech',
        city: 'Seattle',
        venue: 'Seattle Convention Center',
        eventDate: new Date('2027-04-22T10:00:00Z'),
        price: 95,
        description: 'A hands-on workshop for building reliable, evaluated AI applications.',
        totalSeats: 180,
        availableSeats: 180,
        poster: `${base}photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'Symphony in the Park',
        artistOrHost: 'Metro Philharmonic',
        category: 'Concert',
        city: 'Miami',
        venue: 'Bayfront Park',
        eventDate: new Date('2027-05-01T20:00:00Z'),
        price: 35,
        description: 'A sweeping orchestral performance beneath the stars.',
        totalSeats: 600,
        availableSeats: 600,
        poster: `${base}photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'Harbor Lights Live',
        artistOrHost: 'The Shorelines',
        category: 'Concert',
        city: 'Baltimore',
        venue: 'Pier Six Pavilion',
        eventDate: new Date('2027-07-10T19:30:00Z'),
        price: 110,
        description: 'An open-air summer concert with warm vocals and a waterfront view.',
        totalSeats: 420,
        availableSeats: 420,
        poster: `${base}photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'Creative Code Forum',
        artistOrHost: 'Makers and Machines',
        category: 'Tech',
        city: 'London',
        venue: 'The Design Museum',
        eventDate: new Date('2027-07-24T09:30:00Z'),
        price: 85,
        description: 'A welcoming day of creative technology talks, demos, and practical workshops.',
        totalSeats: 260,
        availableSeats: 260,
        poster: `${base}photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'Acoustic Garden Sessions',
        artistOrHost: 'June Wilder',
        category: 'Concert',
        city: 'Portland',
        venue: 'Crystal Springs Rhododendron Garden',
        eventDate: new Date('2027-08-07T18:00:00Z'),
        price: 42,
        description: 'A relaxed acoustic evening surrounded by flowers and summer light.',
        totalSeats: 160,
        availableSeats: 160,
        poster: `${base}photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'Comedy After Dark',
        artistOrHost: 'The Good Company',
        category: 'Comedy',
        city: 'Philadelphia',
        venue: 'Helium Comedy Club',
        eventDate: new Date('2027-08-21T20:00:00Z'),
        price: 38,
        description: 'A friendly late show full of quick wit, good stories, and big laughs.',
        totalSeats: 190,
        availableSeats: 190,
        poster: `${base}photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'Worlds in Motion',
        artistOrHost: 'Northstar Dance Theatre',
        category: 'Theater',
        city: 'Washington',
        venue: 'Kennedy Center',
        eventDate: new Date('2027-09-11T19:00:00Z'),
        price: 96,
        description: 'A joyful contemporary dance production about finding your place in the world.',
        totalSeats: 520,
        availableSeats: 520,
        poster: `${base}photo-1503095396549-807759245b35?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'Rivalry Night',
        artistOrHost: 'Toronto City FC',
        category: 'Sports',
        city: 'Toronto',
        venue: 'BMO Field',
        eventDate: new Date('2027-09-25T18:30:00Z'),
        price: 68,
        description: 'A lively local derby with a packed crowd and a community fan zone.',
        totalSeats: 900,
        availableSeats: 900,
        poster: `${base}photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'The Great Improvisation',
        artistOrHost: 'Seattle Improv Collective',
        category: 'Comedy',
        city: 'Seattle',
        venue: 'Unexpected Productions',
        eventDate: new Date('2027-10-09T19:30:00Z'),
        price: 32,
        description: 'A one-of-a-kind comedy show shaped by suggestions from the audience.',
        totalSeats: 140,
        availableSeats: 140,
        poster: `${base}photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=900&q=80`
      },
      {
        title: 'Midnight in Verona',
        artistOrHost: 'The Lantern Players',
        category: 'Theater',
        city: 'San Francisco',
        venue: 'The Curran',
        eventDate: new Date('2027-10-23T19:00:00Z'),
        price: 78,
        description: 'A fresh, intimate retelling of a beloved romantic stage story.',
        totalSeats: 360,
        availableSeats: 360,
        poster: `${base}photo-1503095396549-807759245b35?auto=format&fit=crop&w=900&q=80`
      }
    ];

    for (const event of events) {
      await Event.updateOne(
        { title: event.title, city: event.city },
        { $setOnInsert: event },
        { upsert: true }
      );
    }

    const lowSeatEvent = await Event.findOneAndUpdate(
      { title: 'Last Seats Showcase', city: 'Denver' },
      {
        $setOnInsert: {
          title: 'Last Seats Showcase',
          artistOrHost: 'Postman Test Artist',
          category: 'Concert',
          city: 'Denver',
          venue: 'Test Arena',
          eventDate: new Date('2027-11-12T20:00:00Z'),
          price: 60,
          description: 'Low-seat event for booking edge-case tests.',
          totalSeats: 3,
          availableSeats: 3,
          poster: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=80'
        }
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    await Event.findOneAndUpdate(
      { title: 'Sold Out Showcase', city: 'Denver' },
      {
        $setOnInsert: {
          title: 'Sold Out Showcase',
          artistOrHost: 'Sold Out Artists',
          category: 'Concert',
          city: 'Denver',
          venue: 'Test Arena',
          eventDate: new Date('2027-11-20T20:00:00Z'),
          price: 50,
          description: 'Sold-out event for availability tests.',
          totalSeats: 50,
          availableSeats: 0,
          poster: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=80'
        }
      },
      { upsert: true, setDefaultsOnInsert: true }
    );

    const regularUser = await User.findOne({ email: 'user@ticketpulse.com' });
    if (regularUser && lowSeatEvent) {
      const exists = await Booking.exists({ user: regularUser._id, ticketCode: 'TP-SEED-CONFIRMED' });
      if (!exists) {
        await Booking.create({
          user: regularUser._id,
          items: [{ event: lowSeatEvent._id, quantity: 1, price: lowSeatEvent.price }],
          total: lowSeatEvent.price,
          status: 'confirmed',
          ticketCode: 'TP-SEED-CONFIRMED'
        });
        lowSeatEvent.availableSeats = Math.max(0, lowSeatEvent.availableSeats - 1);
        await lowSeatEvent.save();
      }
    }

    console.log('Seed completed: missing sample users and events were added; existing records were preserved.');
  } catch (error) {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
