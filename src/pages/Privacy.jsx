import { Link } from 'react-router-dom'
import './account.css'

const EMAIL = 'sruzyth@gmail.com'

// Keep this in step with what the site really stores: supabase/*.sql, visitor.js and index.html (Google Tag Manager).
export default function Privacy() {
  return (
    <div className="page privacy">
      <h1>Privacy</h1>
      <p>UPSCAtlas is a free study site made by Srujith. This page says what it keeps about you, and why. Last updated on 1 January 2027.</p>

      <h2>In short</h2>
      <ul>
        <li>You can use the site without an account.</li>
        <li>Your details are never sold, and there are no adverts.</li>
        <li>You can have your account and its data deleted by writing to me.</li>
      </ul>

      <h2>If you create an account</h2>
      <ul>
        <li><b>Your details:</b> name and email, and your number of attempts and optional subject if you add them.</li>
        <li><b>Your password:</b> it is stored scrambled, so nobody can read it, not even me.</li>
        <li><b>If you use Google:</b> Google shares your name, email address and profile picture. The site only uses the name and email, to create your account and sign you in. It cannot see your Gmail, contacts or files.</li>
        <li><b>Your study data:</b> answers, test results, notes, bookmarks, planner, timeline entries and study time, so they are there on every device.</li>
        <li><b>Study groups:</b> members of your group can see your name, your posts and your progress there.</li>
        <li><b>Leaderboards:</b> other signed-in people see your first name and the first letter of your second name. You can hide it on your account page.</li>
      </ul>

      <h2>When you visit</h2>
      <ul>
        <li><b>Visit counts:</b> pages opened, time spent, type of device and your state or country, with a random number for your browser. If you are signed in, they are linked to your account. Page-by-page records are deleted after about 100 days.</li>
        <li><b>Google Analytics:</b> it uses cookies to show how the site is used.</li>
        <li><b>Your browser:</b> guest answers and settings stay on your own device.</li>
        <li><b>What you send:</b> messages, reviews and open mock details are kept so I can read and act on them. An email added to a review is used only to reply to it.</li>
        <li><b>If you join the supporters list:</b> the name you type, how you want it shown, the amount you chose and a random number for your browser. Others see only the name as you chose and the month, and you can take your entry off from the same browser. Payments happen in your own app; the site never sees your bank details.</li>
      </ul>

      <h2>Who helps run the site</h2>
      <p>These companies handle data only to provide their service: Supabase (accounts and study data), Cloudflare (delivers the site), Google (sign-in, analytics and fonts) and Brevo (account emails). Their computers may be outside India.</p>

      <h2>Your choices</h2>
      <p>To see, correct or delete your data, write to <a href={`mailto:${EMAIL}?subject=My%20UPSCAtlas%20data`}>{EMAIL}</a> from the email address of your account. Deleting an account also deletes the study data saved in it.</p>
      <p>If this page changes in a way that matters, the date at the top will change too. Questions are welcome at the same address, or through <Link to="/about">About</Link>.</p>
    </div>
  )
}
