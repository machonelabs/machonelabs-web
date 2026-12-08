import { Spotlight } from "@/components/Spotlight";

/** "What we build" as live mini-demos. Pure CSS animation, no JS beyond the spotlight. */
export function Bento() {
  return (
    <Spotlight className="bento">
      {/* Website */}
      <article className="card card-web">
        <header className="card-head">
          <span className="eyebrow">Websites</span>
          <h3>Websites that bring in customers, not just visitors.</h3>
        </header>
        <div className="demo-browser" aria-hidden="true">
          <div className="browser-bar">
            <i />
            <i />
            <i />
            <span>yourbusiness.com</span>
          </div>
          <div className="browser-body">
            <div className="sk sk-title" />
            <div className="sk sk-line" />
            <div className="sk sk-line short" />
            <div className="browser-cta">Book now</div>
            <div className="cursor" />
            <div className="toast">New booking received</div>
          </div>
        </div>
      </article>

      {/* Apps */}
      <article className="card card-app">
        <header className="card-head">
          <span className="eyebrow">Web and mobile apps</span>
          <h3>Apps your customers actually enjoy using.</h3>
        </header>
        <div className="demo-phone" aria-hidden="true">
          <div className="phone-notch" />
          <div className="phone-status">
            <span>9:41</span>
            <span className="phone-icons">
              <span className="sig">
                <i />
                <i />
                <i />
                <i />
              </span>
              <span className="bat" />
            </span>
          </div>
          <div className="phone-head">
            <small>Thursday</small>
            <b>Today&apos;s bookings</b>
          </div>
          <div className="phone-days">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span className="on">Thu</span>
            <span>Fri</span>
          </div>
          <div className="phone-row r1">
            <i className="av a1">S</i>
            <div>
              <b>Sarah · Haircut</b>
              <small>45 min</small>
            </div>
            <span>10:00</span>
          </div>
          <div className="phone-row r2">
            <i className="av a2">M</i>
            <div>
              <b>Marc · Colour</b>
              <small>1 h 30</small>
            </div>
            <span>11:30</span>
          </div>
          <div className="phone-row r3">
            <i className="av a3">L</i>
            <div>
              <b>Léa · Consult</b>
              <small>20 min</small>
            </div>
            <span>14:00</span>
          </div>
          <div className="phone-row r4 accent">
            <i className="av a4">+</i>
            <div>
              <b>New booking</b>
              <small>Just now · paid online</small>
            </div>
            <span>16:15</span>
          </div>
          <div className="phone-btn">Book an appointment</div>
          <div className="phone-home" />
        </div>
      </article>

      {/* AI agent */}
      <article className="card card-ai">
        <header className="card-head">
          <span className="eyebrow">AI agents</span>
          <h3>AI agents that handle the busywork.</h3>
        </header>
        <div className="demo-chat" aria-hidden="true">
          <div className="bubble me">Can you move my 3pm and tell the client?</div>
          <div className="chat-slot">
            <div className="bubble agent typing">
              <i />
              <i />
              <i />
            </div>
            <div className="chat-reply">
              <div className="bubble agent reply">Done. Moved to 4:30, calendar updated, client emailed.</div>
              <div className="agent-steps">
                <span>✓ Calendar</span>
                <span>✓ Email</span>
                <span>✓ CRM</span>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* SaaS */}
      <article className="card card-saas">
        <header className="card-head">
          <span className="eyebrow">SaaS products</span>
          <h3>Your idea, turned into a product people pay for.</h3>
        </header>
        <div className="demo-dash" aria-hidden="true">
          <svg viewBox="0 0 300 110" preserveAspectRatio="none" className="dash-line">
            <path d="M0 95 C 40 90, 60 80, 90 82 S 140 60, 170 55 S 230 30, 300 12" />
          </svg>
          <div className="dash-bars">
            {[38, 52, 46, 64, 58, 76, 90].map((h, i) => (
              <span key={i} style={{ height: `${h}%`, animationDelay: `${i * 0.08}s` }} />
            ))}
          </div>
        </div>
      </article>

      {/* Automation */}
      <article className="card card-auto">
        <header className="card-head">
          <span className="eyebrow">Automation</span>
          <h3>Your tools, finally working together.</h3>
        </header>
        <div className="demo-flow" aria-hidden="true">
          <svg viewBox="0 0 300 120" className="flow-svg">
            <path d="M40 60 C 90 60, 100 25, 150 25" className="wire" />
            <path d="M40 60 C 90 60, 100 95, 150 95" className="wire" />
            <path d="M150 25 C 200 25, 210 60, 260 60" className="wire" />
            <path d="M150 95 C 200 95, 210 60, 260 60" className="wire" />
            <path d="M40 60 C 90 60, 100 25, 150 25" className="pulse" />
            <path d="M150 95 C 200 95, 210 60, 260 60" className="pulse p2" />
          </svg>
          <span className="node n1">Form</span>
          <span className="node n2">Sheets</span>
          <span className="node n3">Email</span>
          <span className="node n4">Slack</span>
        </div>
      </article>

      {/* More */}
      <article className="card card-more">
        <header className="card-head">
          <span className="eyebrow">And more</span>
          <h3>If it runs on code, we can build it.</h3>
        </header>
        <ul className="chips">
          {["Cloud", "Integrations", "Dashboards", "E-commerce", "APIs", "Maintenance", "Consulting", "Migrations"].map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </article>
    </Spotlight>
  );
}
