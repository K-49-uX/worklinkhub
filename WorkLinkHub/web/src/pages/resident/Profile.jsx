import { useEffect, useState } from 'react';
import { User, Save } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import en from '../../content/en.js';

export default function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ name: '', skills: [], languages: [], bio: '', phone: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const completedProfileFields = [
    profile.name.trim(),
    profile.skills.length > 0,
    profile.languages.length > 0,
    profile.phone.trim(),
    profile.bio.trim(),
  ].filter(Boolean).length;
  const profileStrength = Math.round((completedProfileFields / 5) * 100);

  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .get('/resident/profile')
      .then((res) => {
        const p = res.data.profile || {};
        if (live) setProfile({ name: res.data.user?.name || '', skills: p.skills || [], languages: p.languages || [], bio: p.bio || '', phone: p.phone || '' });
      })
      .catch(() => toast.error('Could not load profile'))
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [navigate]);

  const addSkill = () => {
    const s = newSkill.trim();
    if (!s || profile.skills.includes(s)) return;
    setProfile({ ...profile, skills: [...profile.skills, s] });
    setNewSkill('');
  };

  const removeSkill = (s) => setProfile({ ...profile, skills: profile.skills.filter((x) => x !== s) });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/resident/profile', {
        name: profile.name,
        skills: profile.skills,
        languages: profile.languages,
        bio: profile.bio,
        phone: profile.phone,
      });
      toast.success('Profile saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="container section"><div className="full-span"><EmptyState title="Loading…" /></div></div>;

  return (
    <>
      <Navbar />
      <main className="container section">
        <div className="profile-header">
          <div className="avatar">{profile.name ? profile.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : 'U'}</div>
          <h2>Profile</h2>
          <Link className="button button-secondary" to="/app/settings">Settings</Link>
        </div>
        <section className="resident-guide-card" aria-label="Profile strength">
          <strong>Profile strength: {profileStrength}%</strong>
          <div className="progress-track" role="progressbar" aria-valuenow={profileStrength} aria-valuemin="0" aria-valuemax="100">
            <div className="progress-fill" style={{ width: `${profileStrength}%` }} />
          </div>
          {profileStrength < 100 && <p>Add your skills so organizations can find you.</p>}
        </section>
        <form className="profile-form" onSubmit={submit}>
          <Input label="Your name" name="name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required />
          <div className="skills-section">
            <label>Skills</label>
            <div className="skill-chips">
              {profile.skills.map((s) => (
                <span key={s} className="skill-chip">{s} <button type="button" className="remove-chip" onClick={() => removeSkill(s)} aria-label={`Remove ${s}`}>×</button></span>
              ))}
              <div className="skill-input-wrap">
                <Input label="Add skill" name="newSkill" value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addSkill()} />
                <Button type="button" onClick={addSkill}>Add</Button>
              </div>
            </div>
          </div>
          <Input label="Languages (comma separated)" name="languages" value={profile.languages.join(', ')} onChange={(e) => setProfile({ ...profile, languages: e.target.value.split(',').map((l) => l.trim()).filter(Boolean) }) } />
          <Input label="Bio" name="bio" as="textarea" rows={3} value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
          <Input label="Phone" name="phone" type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
          <Button type="submit" loading={saving} className="save-btn"><Save size={16} /> Save changes</Button>
        </form>
      </main>
      <Footer />
    </>
  );
}
