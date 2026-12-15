import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Building2, Mail, MapPin, Phone, UserRound } from 'lucide-react';
import { Card, CardHeading } from '../../components/ui/Card';
import { Input, Textarea } from '../../components/ui/Input';
import type { OnboardingContextValue } from '../../layouts/OnboardingLayout';
import { isValidEmail } from '../../utils/format';
import { OnboardingFooter } from './OnboardingFooter';
import { OnboardingHeader } from './OnboardingHeader';

export function BusinessProfileStep() {
  const { draft, updateDraft, goTo } = useOutletContext<OnboardingContextValue>();
  const [businessName, setBusinessName] = useState(draft.businessName);
  const [description, setDescription] = useState(draft.description);
  const [location, setLocation] = useState(draft.location);
  const [foundedYear, setFoundedYear] = useState<number | string>(draft.foundedYear);
  const [ownerName, setOwnerName] = useState(draft.ownerName);
  const [ownerEmail, setOwnerEmail] = useState(draft.ownerEmail);
  const [ownerPhone, setOwnerPhone] = useState(draft.ownerPhone);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [incomplete, setIncomplete] = useState(false);

  const currentYear = new Date().getFullYear();

  const validate = () => {
    const next: Record<string, string> = {};
    if (!businessName.trim()) next.businessName = 'Nama usaha wajib diisi.';
    if (!description.trim()) next.description = 'Deskripsi usaha wajib diisi.';
    else if (description.trim().length < 20) next.description = 'Deskripsi minimal 20 karakter.';
    if (!location.trim()) next.location = 'Lokasi usaha wajib diisi.';
    const year = Number(foundedYear);
    if (!foundedYear || Number.isNaN(year)) next.foundedYear = 'Tahun berdiri wajib diisi.';
    else if (year < 1900 || year > currentYear) next.foundedYear = `Tahun berdiri harus antara 1900 dan ${currentYear}.`;
    if (!ownerName.trim()) next.ownerName = 'Nama pemilik wajib diisi.';
    if (!ownerEmail.trim()) next.ownerEmail = 'Email pemilik wajib diisi.';
    else if (!isValidEmail(ownerEmail.trim())) next.ownerEmail = 'Format email tidak valid.';
    if (!ownerPhone.trim()) next.ownerPhone = 'Nomor telepon wajib diisi.';
    else if (!/^[0-9+\-\s()]{9,18}$/.test(ownerPhone.trim())) next.ownerPhone = 'Nomor telepon minimal 9 digit.';
    setErrors(next);
    const ok = Object.keys(next).length === 0;
    setIncomplete(!ok);
    return ok;
  };

  const handleContinue = () => {
    if (!validate()) return;
    updateDraft({
      businessName: businessName.trim(),
      description: description.trim(),
      location: location.trim(),
      foundedYear: Number(foundedYear),
      ownerName: ownerName.trim(),
      ownerEmail: ownerEmail.trim().toLowerCase(),
      ownerPhone: ownerPhone.trim(),
    });
    goTo('business-scale');
  };

  return (
    <div className="animate-fade-up">
      <OnboardingHeader
        stepNumber={1}
        title="Profil Usaha"
        description="Ceritakan sedikit tentang usaha Anda. Informasi ini menjadi konteks pencatatan aktivitas dan analisis bisnis."
      />

      <div className="space-y-5">
        <Card padding="lg">
          <CardHeading
            title="Informasi Usaha"
            description="Nama, deskripsi, lokasi, dan tahun usaha mulai berjalan."
          />
          <div className="space-y-4">
            <Input
              label="Nama usaha"
              required
              placeholder="Contoh: Dapur Nusantara"
              icon={<Building2 size={15} />}
              value={businessName}
              error={errors.businessName}
              onChange={(event) => setBusinessName(event.target.value)}
            />
            <Textarea
              label="Deskripsi usaha"
              required
              rows={4}
              placeholder="Jelaskan produk atau layanan utama dan keunggulan usaha Anda."
              value={description}
              error={errors.description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Lokasi"
                required
                placeholder="Kota atau alamat usaha"
                icon={<MapPin size={15} />}
                value={location}
                error={errors.location}
                onChange={(event) => setLocation(event.target.value)}
              />
              <Input
                label="Tahun berdiri"
                type="number"
                required
                min={1900}
                max={currentYear}
                placeholder={`${currentYear}`}
                value={foundedYear}
                error={errors.foundedYear}
                onChange={(event) => setFoundedYear(event.target.value === '' ? '' : Number(event.target.value))}
              />
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <CardHeading
            title="Informasi Pemilik"
            description="Data kontak pemilik atau penanggung jawab usaha."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nama pemilik"
              required
              icon={<UserRound size={15} />}
              value={ownerName}
              error={errors.ownerName}
              onChange={(event) => setOwnerName(event.target.value)}
            />
            <Input
              label="Email pemilik"
              type="email"
              required
              icon={<Mail size={15} />}
              value={ownerEmail}
              error={errors.ownerEmail}
              onChange={(event) => setOwnerEmail(event.target.value)}
            />
            <Input
              label="Nomor telepon pemilik"
              required
              icon={<Phone size={15} />}
              value={ownerPhone}
              error={errors.ownerPhone}
              onChange={(event) => setOwnerPhone(event.target.value)}
            />
          </div>
        </Card>
      </div>

      <OnboardingFooter
        previousDisabled
        onContinue={handleContinue}
        incomplete={incomplete}
        note="Data dapat diubah kapan saja di Profil Usaha."
      />
    </div>
  );
}
