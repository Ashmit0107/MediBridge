# MediBridge

A collaborative digital ecosystem for inclusive health and well-being, built with Next.js, TypeScript, Tailwind CSS, and Firebase.

## Features
- Modern landing page with responsive design
- User authentication (Email/Password & Google) via Firebase
- Login and Sign Up pages with attractive UI
- Environment-based Firebase configuration

## Tech Stack
- [Next.js](https://nextjs.org/) (with TypeScript)
- [Tailwind CSS](https://tailwindcss.com/)
- [Firebase](https://firebase.google.com/) (Authentication)

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn

### Setup
1. **Clone the repository:**
	```bash
	git clone https://github.com/anjishnu-mukherjee/MediBridge.git
	cd MediBridge/client
	```
2. **Install dependencies:**
	```bash
	npm install
	# or
	yarn install
	```
3. **Configure Firebase:**
	- Create a `.env.local` file in the `client` directory with your Firebase credentials:
	  ```env
	  NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
	  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
	  NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
	  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
	  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
	  NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
	  NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
	  ```
	- Enable Email/Password and Google authentication in your Firebase Console.

4. **Run the development server:**
	```bash
	npm run dev
	# or
	yarn dev
	```
	Open [http://localhost:3000](http://localhost:3000) to view the app.

## Project Structure
- `client/src/app/LandingPage/page.tsx` — Main landing page
- `client/src/app/Login/page.tsx` — Login page (Email/Password & Google)
- `client/src/app/SignUp/page.tsx` — Sign Up page (Email/Password & Google)
- `client/src/utils/firebaseconfig.tsx` — Firebase configuration

## License
MIT