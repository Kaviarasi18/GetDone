import * as hi from 'react-icons/hi';

const icons = [
  'HiOutlineLocationMarker',
  'HiOutlineCalendar',
  'HiOutlineClock',
  'HiOutlineUsers',
  'HiStar',
  'HiOutlineBriefcase',
  'HiOutlineShieldCheck',
  'HiOutlineTrendingUp',
  'HiOutlineCash',
  'HiOutlineDocumentText',
  'HiOutlineCreditCard',
  'HiOutlineCheckCircle',
  'HiArrowLeft'
];

console.log("Checking icons:");
icons.forEach(name => {
  console.log(`${name}: ${hi[name] ? 'OK' : 'MISSING'}`);
});
