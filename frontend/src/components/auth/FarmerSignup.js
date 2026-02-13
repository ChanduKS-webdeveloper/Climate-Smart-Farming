import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmojiPatternSelector from './EmojiPatternSelector';
import { NODE_API_BASE_URL } from '../../config';
import axios from 'axios';
import { useAuth } from '../../auth/AuthContext';

const KARNATAKA_DISTRICTS = [
  'Bagalkote',
  'Ballari',
  'Belagavi',
  'Bengaluru Rural',
  'Bengaluru Urban',
  'Bidar',
  'Chamarajanagar',
  'Chikkaballapura',
  'Chikkamagaluru',
  'Chitradurga',
  'Dakshina Kannada',
  'Davanagere',
  'Dharwad',
  'Gadag',
  'Hassan',
  'Haveri',
  'Kalaburagi',
  'Kodagu',
  'Kolar',
  'Koppal',
  'Mandya',
  'Mysuru',
  'Raichur',
  'Ramanagara',
  'Shivamogga',
  'Tumakuru',
  'Udupi',
  'Uttara Kannada',
  'Vijayapura',
  'Vijayanagara',
  'Yadgir',
];

const PRIMARY_CROPS = ['Paddy', 'Ragi', 'Maize', 'Wheat', 'Sugarcane', 'Pulses', 'Oilseeds', 'Horticulture'];
const IRRIGATION_TYPES = ['Rainfed', 'Borewell', 'Drip', 'Canal'];
const SOIL_TYPES = ['Red', 'Black', 'Laterite', 'Alluvial', 'Sandy', 'Clay'];

const TALUKS_BY_DISTRICT = {
  'Bagalkote': ['Bagalkote', 'Jamkhandi', 'Mudhol', 'Badami', 'Bilagi', 'Hunagunda', 'Ilkal', 'Rabkavi Banhatti', 'Guledgudda'],
  'Ballari': ['Ballari', 'Kurugodu', 'Kampli', 'Sanduru', 'Siraguppa'],
  'Belagavi': ['Belagavi', 'Athani', 'Bailhongal', 'Chikkodi', 'Gokak', 'Khanapura', 'Mudalgi', 'Nippani', 'Rayabaga', 'Savadatti', 'Ramadurga', 'Kagawada', 'Hukkeri', 'Kitturu', 'Yargatti'],
  'Bengaluru Rural': ['Devanahalli', 'Doddaballapura', 'Hosakote', 'Nelamangala'],
  'Bengaluru Urban': ['Bengaluru North', 'Bengaluru South', 'Bengaluru East', 'Anekal', 'Yelahanka', 'Kengeri', 'Krishnarajapuram'],
  'Bidar': ['Bidar', 'Basavakalyan', 'Bhalki', 'Aurad', 'Humnabad', 'Kamalnagar', 'Chitguppa'],
  'Chamarajanagar': ['Chamarajanagar', 'Gundlupete', 'Kollegala', 'Yelanduru', 'Hanuru'],
  'Chikkaballapura': ['Chikkaballapura', 'Bagepalli', 'Chintamani', 'Gauribidanur', 'Gudibanda', 'Sidlaghatta', 'Chelur'],
  'Chikkamagaluru': ['Chikkamagaluru', 'Kadur', 'Koppa', 'Mudigere', 'Narasimharajapura', 'Sringeri', 'Tarikere', 'Ajjampura', 'Kalasa'],
  'Chitradurga': ['Chitradurga', 'Challakere', 'Hiriyur', 'Holalkere', 'Hosadurga', 'Molakalmuru'],
  'Dakshina Kannada': ['Mangaluru', 'Ullal', 'Mulki', 'Moodbidri', 'Bantwala', 'Belathangadi', 'Putturu', 'Sulya', 'Kadaba'],
  'Davanagere': ['Davanagere', 'Harihara', 'Channagiri', 'Honnali', 'Jagalur', 'Nyamathi'],
  'Dharwad': ['Dharwad', 'Hubballi (Urban)', 'Hubballi (Rural)', 'Kalghatgi', 'Kundagolu', 'Navalgunda', 'Alnavara', 'Annigeri'],
  'Gadag': ['Gadag', 'Nargund', 'Mundaragi', 'Ron', 'Shirhatti', 'Lakshmeshwara'],
  'Hassan': ['Hassan', 'Arasikere', 'Channarayapattana', 'Holenarsipura', 'Sakleshpura', 'Aluru', 'Arakalagudu', 'Beluru'],
  'Haveri': ['Haveri', 'Ranibennur', 'Byadgi', 'Hangal', 'Savanuru', 'Hirekeruru', 'Shiggavi', 'Rattihalli'],
  'Kalaburagi': ['Kalaburagi', 'Afzalpura', 'Alanda', 'Chincholi', 'Chitapura', 'Jevargi', 'Sedam', 'Kamalapura', 'Shahabad', 'Kalgi', 'Yedrami'],
  'Kodagu': ['Madikeri', 'Somawarapete', 'Virajapete', 'Kushalanagara'],
  'Kolar': ['Kolar', 'Bangarapete', 'Maluru', 'Mulabagilu', 'Srinivasapura', 'Kolar Gold Fields'],
  'Koppal': ['Koppala', 'Gangavathi', 'Kushtagi', 'Yalaburga', 'Kanakagiri', 'Kukanoor', 'Karatagi'],
  'Mandya': ['Mandya', 'Malavalli', 'Maddur', 'Srirangapattana', 'Nagamangala', 'Krishnarajapete', 'Pandavapura', 'K.R. Pete'],
  'Mysuru': ['Mysuru', 'T. Narasipura', 'Hunsur', 'Piriyapattana', 'Heggadadevankote', 'Saraguru', 'Nanjangud', 'Krishnarajanagara'],
  'Raichur': ['Raichur', 'Sindhanur', 'Manvi', 'Devadurga', 'Lingsugur', 'Maski', 'Sirwar'],
  'Ramanagara': ['Ramanagara', 'Channapattana', 'Magadi', 'Kanakapura'],
  'Shivamogga': ['Shivamogga', 'Bhadravathi', 'Shikaripura', 'Sagar', 'Sorab', 'Thirthahalli', 'Hosanagara'],
  'Tumakuru': ['Tumakuru', 'Chiknayakanahalli', 'Gubbi', 'Huliyar', 'Koratagere', 'Kunigal', 'Madhugiri', 'Pavagada', 'Sira', 'Tiptur', 'Turuvekere'],
  'Udupi': ['Udupi', 'Brahmavara', 'Karkal', 'Kapu', 'Kundapura', 'Hebri', 'Byndoor'],
  'Uttara Kannada': ['Karwar', 'Ankola', 'Bhatkal', 'Dandeli', 'Haliyal', 'Honnavar', 'Joida', 'Kumta', 'Mundgod', 'Siddapur', 'Sirsi', 'Yellapur'],
  'Vijayapura': ['Vijayapura', 'Basavana Bagewadi', 'Indi', 'Muddebihal', 'Sindagi', 'Tikota', 'Babaleshwar', 'Devar Hippargi', 'Chadchan', 'Kolhar', 'Nalatwad'],
  'Vijayanagara': ['Hosapete', 'Hagaribommanahalli', 'Harpanahalli', 'Hoovina Hadagali', 'Kudligi', 'Kotturu'],
  'Yadgir': ['Yadgir', 'Shahapur', 'Surapur', 'Gurumitkal', 'Hunsagi', 'Vadagera'],
};

const CROPS_BY_DISTRICT = {
  'Bengaluru Urban': ['Ragi', 'Vegetables', 'Mulberry'],
  Mandya: ['Paddy', 'Sugarcane', 'Ragi'],
  Mysuru: ['Paddy', 'Ragi', 'Pulses'],
  'Chikkamagaluru': ['Coffee', 'Arecanut', 'Paddy'],
  'Dakshina Kannada': ['Arecanut', 'Coconut', 'Paddy'],
};

function FarmerSignup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [form, setForm] = useState({
    name: '',
    district: '',
    taluk: '',
    village: '',
    farm_size: '',
    primary_crop: '',
    irrigation_type: '',
    soil_type: '',
    aadhaar_last4: '',
    mobile: '',
  });
  const [pattern, setPattern] = useState([]);
  const [confirmPattern, setConfirmPattern] = useState([]);
  const [otherCrop, setOtherCrop] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'aadhaar_last4') {
      const digits = value.replace(/[^0-9]/g, '').slice(0, 4);
      setForm((prev) => ({ ...prev, [name]: digits }));
    } else if (name === 'farm_size') {
      setForm((prev) => ({ ...prev, [name]: value.replace(/[^0-9.]/g, '') }));
    } else if (name === 'district') {
      // RESET taluk and crop when district changes to prevent nonsensical state
      setForm((prev) => ({
        ...prev,
        district: value,
        taluk: '',
        primary_crop: ''
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const talukOptions = TALUKS_BY_DISTRICT[form.district] || [];
  const cropOptions = CROPS_BY_DISTRICT[form.district] || PRIMARY_CROPS;

  const isValid = useMemo(() => {
    if (!form.name.trim()) return false;
    if (!form.district) return false;
    if (!form.taluk.trim()) return false;
    if (!form.village.trim()) return false;

    const primaryCropValid =
      form.primary_crop &&
      (form.primary_crop !== 'OTHER' || (form.primary_crop === 'OTHER' && otherCrop.trim().length > 0));

    if (!primaryCropValid) return false;
    if (!form.irrigation_type) return false;
    if (!form.soil_type) return false;
    if (!/^\d{4}$/.test(form.aadhaar_last4)) return false;
    if (pattern.length !== 4) return false;
    if (confirmPattern.length !== 4) return false;
    if (JSON.stringify(pattern) !== JSON.stringify(confirmPattern)) return false;
    return true;
  }, [form, pattern, confirmPattern, otherCrop]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    setError('');
    setSuccess('');

    const primaryCropValue =
      form.primary_crop === 'OTHER' ? otherCrop.trim() : form.primary_crop;

    try {
      const res = await signup('farmer', {
        ...form,
        primary_crop: primaryCropValue,
        farm_size: form.farm_size ? Number(form.farm_size) : null,
        emoji_pattern: pattern,
        confirm_emoji_pattern: confirmPattern,
      });
      if (res.ok) {
        setSuccess('Farmer registered successfully. Redirecting to login...');
        setTimeout(() => navigate('/farmer/login'), 1500);
      } else {
        setError(res.error || 'Signup failed. Please try again.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-emerald-50/30 flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-4xl bg-white shadow-lg rounded-2xl border border-emerald-200 p-8">
        <div className="mb-6 sm:mb-8 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-1">Farmer Signup</h1>
          <p className="text-sm text-gray-600">
            Create your ಅಕ್ಷಯ ಕೃಷಿ account using Aadhaar last 4 digits and a secure emoji pattern.
          </p>
        </div>

        {error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-2 rounded-lg">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 px-4 py-2 rounded-lg">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">District (Karnataka)</label>
                <select
                  name="district"
                  value={form.district}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                >
                  <option value="">Select district</option>
                  {KARNATAKA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Taluk</label>
                {talukOptions.length > 0 ? (
                  <select
                    name="taluk"
                    value={form.taluk}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  >
                    <option value="">Select taluk</option>
                    {talukOptions.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    name="taluk"
                    value={form.taluk}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Village / Hobli</label>
                <input
                  type="text"
                  name="village"
                  value={form.village}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Farm Size (acres)</label>
                <input
                  type="text"
                  name="farm_size"
                  value={form.farm_size}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Optional"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Primary Crop</label>
                <select
                  name="primary_crop"
                  value={form.primary_crop}
                  onChange={(e) => {
                    handleChange(e);
                    if (e.target.value !== 'OTHER') setOtherCrop('');
                  }}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                >
                  <option value="">Select primary crop</option>
                  {cropOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="OTHER">Other (specify)</option>
                </select>
                {form.primary_crop === 'OTHER' && (
                  <input
                    type="text"
                    value={otherCrop}
                    onChange={(e) => setOtherCrop(e.target.value)}
                    placeholder="Enter other crop name"
                    className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Irrigation Type</label>
                <select
                  name="irrigation_type"
                  value={form.irrigation_type}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                >
                  <option value="">Select irrigation type</option>
                  {IRRIGATION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Soil Type</label>
                <select
                  name="soil_type"
                  value={form.soil_type}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                >
                  <option value="">Select soil type</option>
                  {SOIL_TYPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Aadhaar Last 4 Digits</label>
                  <input
                    type="text"
                    name="aadhaar_last4"
                    value={form.aadhaar_last4}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm tracking-[0.3em] text-center focus:outline-none focus:ring-2 focus:ring-green-500"
                    maxLength={4}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Mobile (optional)</label>
                  <input
                    type="tel"
                    name="mobile"
                    value={form.mobile}
                    onChange={handleChange}
                    placeholder="10-digit number"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Emoji pattern */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <EmojiPatternSelector
              title="Emoji Password Pattern"
              pattern={pattern}
              onChange={setPattern}
              helper="Choose exactly 4 emojis in order. Remember this sequence – it works like your password."
            />
            <EmojiPatternSelector
              title="Confirm Emoji Pattern"
              pattern={confirmPattern}
              onChange={setConfirmPattern}
              helper="Repeat the same 4 emojis in the same order to confirm."
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
            <p className="text-[11px] text-gray-500 max-w-md">
              We only store the last 4 Aadhaar digits and your emoji pattern in encrypted form. Never share your full
              Aadhaar number.
            </p>
            <div className="flex gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="flex-1 sm:flex-none px-5 py-2 rounded-full border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!isValid || submitting}
                className={`flex-1 sm:flex-none px-6 py-2 rounded-full text-sm font-semibold text-white shadow-md transition-colors
                  ${isValid && !submitting ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 cursor-not-allowed'}`}
              >
                {submitting ? 'Creating account…' : 'Create Farmer Account'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default FarmerSignup;
