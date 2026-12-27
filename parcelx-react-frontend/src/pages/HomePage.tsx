import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_HOME_PATH } from '../lib/constants';
import '../styles/freight-scroll-hero.css';

const URL_1080 =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/e02bb27f-80d8-445f-a03e-1b609dac4261.mp4';
const URL_720 =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/e8eb434f-d097-4b1b-b9e6-c8b46fa43040.mp4';
const POSTER =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/5e018553-cb8a-420a-819f-fcdfa08e5df0.jpg';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function HomePage() {
  const { session } = useAuth();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastBlockRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    const track = trackRef.current;
    const lastBlock = lastBlockRef.current;
    if (!video || !track || !lastBlock) return;

    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const saveData = Boolean(nav.connection && nav.connection.saveData);
    const smallScreen = window.innerWidth <= 900;
    video.src = smallScreen || saveData ? URL_720 : URL_1080;
    video.load();

    let trackTop = 0;
    let lastBlockBottom = 0;
    let endDist = 1;
    let curTime = 0;
    let targetTime = 0;
    let pendingSeek = false;
    let rafId = 0;

    const computeLayout = () => {
      const vh = window.innerHeight;
      const tRect = track.getBoundingClientRect();
      const bRect = lastBlock.getBoundingClientRect();
      trackTop = tRect.top + window.scrollY;
      lastBlockBottom = bRect.bottom - tRect.top;
      endDist = Math.max(1, lastBlockBottom + 0.75 * vh);
      track.style.height = `${endDist + vh}px`;
    };

    const progressToClipProgress = (p: number) => {
      const knee = clamp(lastBlockBottom / endDist, 0.05, 0.95);
      if (p < knee) {
        return (p / knee) * 0.46;
      }
      return 0.46 + ((p - knee) / (1 - knee)) * 0.54;
    };

    const computeTargetTimeFromScroll = (scrollY: number) => {
      const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 5.04;
      const maxT = Math.max(0, dur - 1 / 48);
      const p = clamp((scrollY - trackTop) / endDist, 0, 1);
      return progressToClipProgress(p) * maxT;
    };

    const applySeek = (t: number) => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      const clamped = clamp(t, 0, Math.max(0, video.duration - 1 / 48));
      if (video.seeking) {
        pendingSeek = true;
        return;
      }
      if (Math.abs(clamped - video.currentTime) > 1 / 60) {
        video.currentTime = clamped;
      }
    };

    const onSeeked = () => {
      if (pendingSeek) {
        pendingSeek = false;
        applySeek(curTime);
      }
    };

    const onLoadedMetadata = () => {
      computeLayout();
      targetTime = computeTargetTimeFromScroll(window.scrollY);
      curTime = targetTime;
      applySeek(curTime);
    };

    const tick = () => {
      const p = clamp((window.scrollY - trackTop) / endDist, 0, 1);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }
      if (cueRef.current) {
        cueRef.current.classList.toggle('is-hidden', p > 0.08);
      }
      if (navRef.current) {
        navRef.current.classList.toggle('is-light', p > 0.88);
      }
      targetTime = computeTargetTimeFromScroll(window.scrollY);
      curTime += (targetTime - curTime) * 0.22;
      if (Math.abs(targetTime - curTime) < 0.0005) curTime = targetTime;
      if (!video.seeking && Math.abs(curTime - video.currentTime) > 1 / 60) {
        applySeek(curTime);
      }
      rafId = requestAnimationFrame(tick);
    };

    video.addEventListener('seeked', onSeeked);
    video.addEventListener('loadedmetadata', onLoadedMetadata);
    window.addEventListener('resize', computeLayout, { passive: true });
    window.addEventListener('load', computeLayout);

    computeLayout();
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      window.removeEventListener('resize', computeLayout);
      window.removeEventListener('load', computeLayout);
    };
  }, []);

  return (
    <div className="fr-hero">
      <div className="fr-progress" aria-hidden="true">
        <div className="fr-progress-bar" ref={progressBarRef} />
      </div>

      <nav ref={navRef} className="fr-nav" aria-label="Primary navigation">
        <Link to="/" className="fr-brand">
          ParcelX
        </Link>
        <div className="fr-nav-links">
          {session ? (
            <>
              <Link to={ROLE_HOME_PATH[session.role]} className="fr-nav-pill is-primary">
                {session.role === 'ADMIN'
                  ? 'Admin Console'
                  : session.role === 'COURIER'
                    ? 'Courier Queue'
                    : 'Dashboard'}
              </Link>
              {session.role === 'CUSTOMER' && (
                <Link to="/parcels/new" className="fr-nav-pill fr-nav-hide-sm">
                  Book Parcel
                </Link>
              )}
            </>
          ) : (
            <>
              <Link to="/courier/login" className="fr-nav-pill fr-nav-hide-sm">
                Courier
              </Link>
              <Link to="/admin/login" className="fr-nav-pill fr-nav-hide-sm">
                Admin
              </Link>
              <Link to="/login" className="fr-nav-pill is-primary">
                Sign In
              </Link>
            </>
          )}
        </div>
      </nav>

      <div ref={cueRef} className="fr-scroll-cue" aria-hidden="true">
        <span className="fr-scroll-dot" />
        <span>Scroll to explore</span>
      </div>

      <div className="fr-track" ref={trackRef}>
        <div className="fr-scene">
          <video ref={videoRef} muted playsInline preload="auto" poster={POSTER} />
        </div>

        <div className="fr-content">
          <div className="fr-intro">
            <p className="fr-eyebrow">WHY US</p>
            <h1 className="fr-headline">
              <span>LOGISTICS</span>
              <span>THAT WORKS</span>
              <span>AS HARD AS</span>
              <span>YOU DO.</span>
            </h1>
          </div>

          <article className="fr-feature fr-f1 align-right">
            <div className="fr-feature-icon" aria-hidden="true">
              <svg viewBox="0 0 36 36" fill="none">
                <circle
                  cx="18"
                  cy="18"
                  r="16"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeDasharray="2.4 2.8"
                />
                <circle cx="18" cy="18" r="9.5" fill="currentColor" />
                <ellipse cx="18" cy="18" rx="4.2" ry="9.5" stroke="#0a0b0c" strokeWidth="1.2" />
                <line x1="8.8" y1="18" x2="27.2" y2="18" stroke="#0a0b0c" strokeWidth="1.2" />
                <line x1="10.2" y1="13.5" x2="25.8" y2="13.5" stroke="#0a0b0c" strokeWidth="1" />
                <line x1="10.2" y1="22.5" x2="25.8" y2="22.5" stroke="#0a0b0c" strokeWidth="1" />
              </svg>
            </div>
            <h2 className="fr-feature-title">
              <span className="ln">One point</span>
              <span className="ln">of contact</span>
            </h2>
            <p className="fr-feature-body">
              <span className="ln">No more chasing multiple vendors. One </span>
              <span className="ln">team manages your entire end-to-end flow, </span>
              <span className="ln">origin to destination.</span>
            </p>
          </article>

          <article className="fr-feature fr-f2 align-left">
            <div className="fr-feature-icon" aria-hidden="true">
              <svg viewBox="0 0 36 36" fill="none">
                <rect x="4" y="21" width="12" height="9" rx="1.2" fill="currentColor" />
                <rect
                  x="13"
                  y="13.5"
                  width="12"
                  height="9"
                  rx="1.2"
                  fill="currentColor"
                  stroke="#0a0b0c"
                  strokeWidth="1.1"
                />
                <rect
                  x="20"
                  y="6"
                  width="12"
                  height="9"
                  rx="1.2"
                  fill="currentColor"
                  stroke="#0a0b0c"
                  strokeWidth="1.1"
                />
              </svg>
            </div>
            <h2 className="fr-feature-title">
              <span className="ln">Full supply</span>
              <span className="ln">chain visibility</span>
            </h2>
            <p className="fr-feature-body">
              <span className="ln">Track your freight in real time and get </span>
              <span className="ln">proactive updates before issues become </span>
              <span className="ln">delays.</span>
            </p>
          </article>

          <article className="fr-feature fr-f3 align-right">
            <div className="fr-feature-icon" aria-hidden="true">
              <svg viewBox="0 0 36 36" fill="none">
                <circle
                  cx="18"
                  cy="18"
                  r="16"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeDasharray="2.4 2.8"
                />
                <circle cx="18" cy="18" r="10.2" fill="currentColor" />
                <path
                  d="M13.2 18.2l3.2 3.2 6.6-6.8"
                  stroke="#0a0b0c"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2 className="fr-feature-title">
              <span className="ln">Compliance</span>
              <span className="ln">you can trust</span>
            </h2>
            <p className="fr-feature-body">
              <span className="ln">Licensed customs brokers keep your </span>
              <span className="ln">shipments moving within every regulatory </span>
              <span className="ln">requirement, border to border.</span>
            </p>
          </article>

          <article className="fr-feature fr-f4 align-left">
            <div className="fr-feature-icon" aria-hidden="true">
              <svg viewBox="0 0 36 36" fill="none">
                <path d="M18 4.5v27" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                <path
                  d="M24.8 12.2c0-2.9-3-5-6.8-5s-6.8 2.1-6.8 5 2.4 4.3 6.8 5.4c4.4 1.1 7.2 2.4 7.2 5.7 0 3.2-3.2 5.5-7.2 5.5s-7.2-2.2-7.2-5.4"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2 className="fr-feature-title">
              <span className="ln">Competitive,</span>
              <span className="ln">transparent pricing</span>
            </h2>
            <p className="fr-feature-body">
              <span className="ln">No hidden fees. Clear, competitive pricing </span>
              <span className="ln">backed by responsive sales support </span>
              <span className="ln">throughout the shipment.</span>
            </p>
          </article>

          <article className="fr-feature fr-f5 align-center" ref={lastBlockRef}>
            <div className="fr-feature-icon" aria-hidden="true">
              <svg viewBox="0 0 36 36" fill="none">
                <path
                  d="M9 10l8.5 8L9 26M18.5 10L27 18l-8.5 8"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2 className="fr-feature-title">
              <span className="ln">Fast issue</span>
              <span className="ln">resolution</span>
            </h2>
            <p className="fr-feature-body">
              <span className="ln">When something unexpected happens, we </span>
              <span className="ln">do not point fingers, we solve it. Our team </span>
              <span className="ln">acts at once to protect your timeline.</span>
            </p>
          </article>
        </div>
      </div>

      <section className="fr-trust" aria-label="Founder and contact details">
        <div className="fr-trust-fade" aria-hidden="true" />
        <div className="fr-trust-surface">
          <div className="fr-trust-inner">
            <header className="fr-trust-header">
              <h2 className="fr-trust-title">
                <span>BUILT</span>
                <span>WITH PRECISION</span>
                <span className="muted">AT PARCELX</span>
              </h2>
              <p className="fr-trust-note">
                Every parcel carries a promise. ParcelX brings booking, dispatch, and real-time
                tracking together in one clear, dependable workflow.
              </p>
            </header>

            <div className="fr-quote-row">
              <div>
                <p className="fr-quote-name">Nitin Gupta</p>
                <p className="fr-quote-role">Founder, ParcelX</p>
              </div>
              <p className="fr-quote-text">
                “Great logistics should feel effortless. Our goal at ParcelX is simple — clear
                visibility, honest timelines, and reliable delivery on every single shipment from
                pickup to doorstep.”
              </p>
            </div>

            <div className="fr-quote-row">
              <div>
                <p className="fr-quote-name">Email</p>
                <p className="fr-quote-role">Direct support &amp; inquiries</p>
              </div>
              <p className="fr-quote-text">
                <a
                  href="mailto:guptanitintd@gmail.com"
                  className="text-[#141516] underline decoration-[#141516]/25 underline-offset-4 transition hover:decoration-[#141516]"
                >
                  guptanitintd@gmail.com
                </a>
              </p>
            </div>

            <div className="fr-quote-row">
              <div>
                <p className="fr-quote-name">Mobile</p>
                <p className="fr-quote-role">Call or WhatsApp</p>
              </div>
              <p className="fr-quote-text tabular-nums">
                <a
                  href="tel:+917224978843"
                  className="text-[#141516] underline decoration-[#141516]/25 underline-offset-4 transition hover:decoration-[#141516]"
                >
                  +91 72249 78843
                </a>
              </p>
            </div>
          </div>

          <footer className="fr-footer">
            <span>© ParcelX · Nitin Gupta · guptanitintd@gmail.com · +91 72249 78843</span>
            <div className="fr-footer-links">
              <Link to="/track">Track Parcel</Link>
              <Link to="/login">Customer Sign In</Link>
              <Link to="/register">Create Account</Link>
              <Link to="/courier/login">Courier Portal</Link>
              <Link to="/admin/login">Admin Portal</Link>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
}
