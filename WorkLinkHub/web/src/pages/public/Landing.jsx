import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar.jsx";
import Footer from "../../components/Footer.jsx";
import OpportunityCard from "../../components/OpportunityCard.jsx";
import StatCard from "../../components/StatCard.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { OpportunitySkeleton } from "../../components/Skeleton.jsx";
import api from "../../api/axios.js";
import en from "../../content/en.js";

export default function Landing() {
  const [summary, setSummary] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let live = true;
    Promise.allSettled([api.get("/public/summary"), api.get("/plans")])
      .then(([summaryResponse, plansResponse]) => {
        if (!live) return;
        if (summaryResponse.status === "fulfilled")
          setSummary(summaryResponse.value.data);
        if (plansResponse.status === "fulfilled")
          setPlans(plansResponse.value.data);
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, []);
  const metrics = [
    {
      label: en.landing.opportunityCount,
      value: summary?.opportunities ?? "â€”",
    },
    {
      label: en.landing.organizationCount,
      value: summary?.organizations ?? "â€”",
    },
    { label: en.landing.residentCount, value: summary?.residents ?? "â€”" },
  ];
  return (
    <>
      <Navbar />
      <main>
        <section className="hero">
          <div className="hero-background">
            <img
              src="/landing-hero.jpg"
              alt="Organizations together for a common purpose"
              className="hero-image"
            />
          </div>
          <div className="hero-overlay"></div>
          <div className="container hero-content">
            <div className="hero-copy">
              <span className="eyebrow hero-eyebrow">{en.landing.eyebrow}</span>
              <h1>{en.landing.title}</h1>
              <p>{en.landing.intro}</p>
              <div className="hero-actions">
                <Link
                  className="button button-primary button-large"
                  to="/#latest"
                >
                  {en.landing.find}
                </Link>
                <Link
                  className="button button-glass button-large"
                  to="/register-organization"
                >
                  {en.landing.registerOrg}
                </Link>
              </div>
              <div className="hero-trust">
                <span>Made for people and organizations in Kakuma</span>
              </div>
            </div>
          </div>
        </section>
        <section id="how-it-works" className="section how-section">
          <div className="container">
            <div className="section-heading">
              <span className="eyebrow">{en.components.simpleSteps}</span>
              <h2>{en.landing.howTitle}</h2>
              <p>{en.landing.howIntro}</p>
            </div>
            <div className="steps-grid">
              {en.landing.steps.map(([number, title, description]) => (
                <article className="step-card" key={number}>
                  <span className="step-number">{number}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section id="about" className="section about-section">
          <div className="container about-grid">
            <div className="about-copy">
              <span className="eyebrow">{en.landing.aboutEyebrow}</span>
              <h2>{en.landing.aboutTitle}</h2>
              <p>{en.landing.aboutIntro}</p>
            </div>
            <div className="about-audience">
              <article>
                <div>
                  <h3>{en.landing.aboutResidentTitle}</h3>
                  <p>{en.landing.aboutResident}</p>
                </div>
              </article>
              <article>
                <div>
                  <h3>{en.landing.aboutOrgTitle}</h3>
                  <p>{en.landing.aboutOrg}</p>
                </div>
              </article>
            </div>
          </div>
        </section>
        <section className="metrics-band">
          <div className="container metrics-inner">
            <div className="metrics-heading">
              <span className="eyebrow">{en.landing.workHappening}</span>
              <h2>{en.components.statsTitle}</h2>
            </div>
            <div className="metrics-grid">
              {metrics.map((item) => (
                <StatCard
                  key={item.label}
                  {...item}
                  note={loading ? en.landing.updating : null}
                />
              ))}
            </div>
          </div>
        </section>
        <section id="latest" className="section latest-section">
          <div className="container">
            <div className="section-row">
              <div className="section-heading align-left">
                <span className="eyebrow">{en.landing.firstLook}</span>
                <h2>{en.landing.latestTitle}</h2>
                <p>{en.landing.latestIntro}</p>
              </div>
              <Link to="/login" className="text-link">
                {en.landing.browseMore}
              </Link>
            </div>
            <div className="opportunity-grid">
              {loading ? (
                [1, 2, 3].map((i) => <OpportunitySkeleton key={i} />)
              ) : summary?.latest?.length ? (
                summary.latest.map((opp) => (
                  <OpportunityCard
                    key={opp._id}
                    opportunity={opp}
                    showIcons={false}
                  />
                ))
              ) : (
                <div className="full-span">
                  <EmptyState
                    title={en.landing.emptyOpps}
                    description={summary ? "" : en.components.blankOpportunity}
                    showMark={false}
                  />
                </div>
              )}
            </div>
          </div>
        </section>
        <section id="plans" className="section plans-section">
          <div className="container">
            <div className="section-heading">
              <span className="eyebrow">{en.landing.localOrgs}</span>
              <h2>{en.landing.plansTitle}</h2>
              <p>{en.landing.plansIntro}</p>
            </div>
            <div className="plans-grid">
              {plans.length ? (
                plans.map((plan, i) => (
                  <article
                    className={`plan-card ${i === 1 ? "plan-featured" : ""}`}
                    key={plan._id}
                  >
                    <span className="plan-name">{plan.name}</span>
                    {i === 1 && (
                      <span className="plan-popular">{en.landing.popular}</span>
                    )}
                    <p className="plan-price">
                      <span>{plan.price}</span>
                      <small> / {en.landing.perMonth}</small>
                    </p>
                    <p className="plan-limit">
                      Up to {plan.maxActivePosts} {en.landing.activeLimit}
                    </p>
                    <div className="plan-rule" />
                    <p className="plan-duration">
                      {plan.durationDays} {en.landing.days}
                    </p>
                    <Link
                      to="/register-organization"
                      className={
                        i === 1
                          ? "button button-primary plan-button"
                          : "button button-secondary plan-button"
                      }
                    >
                      {en.landing.plansCta}
                    </Link>
                  </article>
                ))
              ) : (
                <div className="full-span">
                  <EmptyState
                    title={en.landing.loadingPlans}
                    description={en.landing.plansUnavailable}
                    showMark={false}
                  />
                </div>
              )}
            </div>
          </div>
        </section>
        <section className="closing-cta">
          <div className="container closing-inner">
            <div>
              <span className="eyebrow">{en.landing.ctaEyebrow}</span>
              <h2>{en.landing.ctaTitle}</h2>
            </div>
            <Link className="button button-white button-large" to="/register">
              {en.landing.ctaButton}
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
