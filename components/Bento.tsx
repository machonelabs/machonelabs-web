import { Spotlight } from "@/components/Spotlight";
import type { Dict } from "@/lib/i18n";

/** "What we build" as live mini-demos. Pure CSS animation, no JS beyond the spotlight. */
export function Bento({ t }: { t: Dict["services"] }) {
  return (
    <Spotlight className="bento">
      {/* Website */}
      <article className="card card-web">
        <header className="card-head">
          <span className="eyebrow">{t.web.eyebrow}</span>
          <h3>{t.web.title}</h3>
        </header>
        <div className="demo-browser" aria-hidden="true">
          <div className="browser-bar">
            <i />
            <i />
            <i />
            <span>{t.web.url}</span>
          </div>
          <div className="browser-body">
            <div className="sk sk-title" />
            <div className="sk sk-line" />
            <div className="sk sk-line short" />
            <div className="browser-cta">{t.web.cta}</div>
            <div className="cursor" />
            <div className="toast">{t.web.toast}</div>
          </div>
        </div>
      </article>

      {/* Apps */}
      <article className="card card-app">
        <header className="card-head">
          <span className="eyebrow">{t.app.eyebrow}</span>
          <h3>{t.app.title}</h3>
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
            <small>{t.app.day}</small>
            <b>{t.app.heading}</b>
          </div>
          <div className="phone-days">
            {t.app.days.map((d, i) => (
              <span key={d} className={i === 3 ? "on" : ""}>
                {d}
              </span>
            ))}
          </div>
          {t.app.rows.map(([title, sub], i) => (
            <div key={title} className={`phone-row r${i + 1}${i === 3 ? " accent" : ""}`}>
              <i className={`av a${i + 1}`}>{i === 3 ? "+" : title.charAt(0)}</i>
              <div>
                <b>{title}</b>
                <small>{sub}</small>
              </div>
              <span>{["10:00", "11:30", "14:00", "16:15"][i]}</span>
            </div>
          ))}
          <div className="phone-btn">{t.app.button}</div>
          <div className="phone-home" />
        </div>
      </article>

      {/* AI agent */}
      <article className="card card-ai">
        <header className="card-head">
          <span className="eyebrow">{t.ai.eyebrow}</span>
          <h3>{t.ai.title}</h3>
        </header>
        <div className="demo-chat" aria-hidden="true">
          <div className="bubble me">{t.ai.ask}</div>
          <div className="chat-slot">
            <div className="bubble agent typing">
              <i />
              <i />
              <i />
            </div>
            <div className="chat-reply">
              <div className="bubble agent reply">{t.ai.reply}</div>
              <div className="agent-steps">
                {t.ai.steps.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* SaaS */}
      <article className="card card-saas">
        <header className="card-head">
          <span className="eyebrow">{t.saas.eyebrow}</span>
          <h3>{t.saas.title}</h3>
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
          <span className="eyebrow">{t.auto.eyebrow}</span>
          <h3>{t.auto.title}</h3>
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
          <span className="node n1">{t.auto.nodes[0]}</span>
          <span className="node n2">{t.auto.nodes[1]}</span>
          <span className="node n3">{t.auto.nodes[2]}</span>
          <span className="node n4">{t.auto.nodes[3]}</span>
        </div>
      </article>

      {/* More */}
      <article className="card card-more">
        <header className="card-head">
          <span className="eyebrow">{t.other.eyebrow}</span>
          <h3>{t.other.title}</h3>
        </header>
        <ul className="chips">
          {t.other.chips.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </article>
    </Spotlight>
  );
}
