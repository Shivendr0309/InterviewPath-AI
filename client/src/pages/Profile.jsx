import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FaUser, FaSave, FaCamera } from "react-icons/fa";

import api from "../api/axios";

import ProfileHeader from "../components/profile/ProfileHeader";
import PersonalInfo from "../components/profile/PersonalInfo";
import Education from "../components/profile/Education";
import Skills from "../components/profile/Skills";
import Projects from "../components/profile/Projects";
import Experience from "../components/profile/Experience";
import CodingProfiles from "../components/profile/CodingProfiles";
import ResumeSection from "../components/profile/ResumeSection";
import TargetCompanies from "../components/profile/TargetCompanies";

import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

const emptyEducation = {
  degree: "",
  college: "",
  field: "",
  startYear: "",
  endYear: "",
  percentage: "",
};

function Profile() {
  const { updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    profileImage: "",
    profileImageFile: null,

    phone: "",
    city: "",
    state: "",
    dateOfBirth: "",
    headline: "",

    education: [{ ...emptyEducation }],

    skills: [],
    projects: [],
    experiences: [],

    codingProfiles: {
      github: "",
      linkedin: "",
      leetcode: "",
      geeksforgeeks: "",
    },

    targetCompanies: "",
  });

  // =====================================================
  // LOAD PROFILE
  // =====================================================

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/profile");

        if (res.data.success) {
          const data = res.data.profile;

          setProfile({
            fullName: data.fullName || "",
            email: data.email || "",
            profileImage: data.profileImage || "",
            profileImageFile: null,

            phone: data.phone || "",
            city: data.city || "",
            state: data.state || "",
            dateOfBirth: data.dateOfBirth || "",
            headline: data.headline || "",

            education:
              data.education?.length > 0
                ? data.education
                : [{ ...emptyEducation }],

            skills: data.skills || [],
            projects: data.projects || [],
            experiences: data.experiences || [],

            codingProfiles: {
              github: data.codingProfiles?.github || "",
              linkedin: data.codingProfiles?.linkedin || "",
              leetcode: data.codingProfiles?.leetcode || "",
              geeksforgeeks:
                data.codingProfiles?.geeksforgeeks || "",
            },

            targetCompanies: data.targetCompanies || "",
          });
        }
      } catch (error) {
        console.error("Failed to load profile:", error);

        toast.error(
          error.response?.data?.message ||
            "Failed to load profile"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // =====================================================
  // UPLOAD PROFILE IMAGE
  // =====================================================

  const handleImageUpload = async () => {
    if (!profile.profileImageFile) {
      return;
    }

    try {
      setUploadingImage(true);

      const formData = new FormData();

      formData.append(
        "profileImage",
        profile.profileImageFile
      );

      const res = await api.post(
        "/profile/image",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (res.data.success) {
        const imageUrl =
          `${import.meta.env.VITE_API_URL}${res.data.profileImage}`;

        setProfile((prev) => ({
          ...prev,
          profileImage: imageUrl,
          profileImageFile: null,
        }));

        updateUser({
          profileImage: imageUrl,
        });

        toast.success(
          "Profile image updated successfully!"
        );
      }
    } catch (error) {
      console.error("Image upload error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to upload profile image"
      );
    } finally {
      setUploadingImage(false);
    }
  };

  // =====================================================
  // SAVE PROFILE
  // =====================================================

  const handleSaveProfile = async () => {
    try {
      setSaving(true);

      // Upload image first if a new image was selected
      if (profile.profileImageFile) {
        await handleImageUpload();
      }

      const {
        profileImageFile,
        ...profileData
      } = profile;

      const res = await api.put(
        "/profile",
        profileData
      );

      if (res.data.success) {
        updateUser({
          fullName:
            res.data.profile.fullName,

          email:
            res.data.profile.email,

          profileImage:
            res.data.profile.profileImage,
        });

        setProfile((prev) => ({
          ...prev,
          profileImage:
            res.data.profile.profileImage ||
            prev.profileImage,
          profileImageFile: null,
        }));

        toast.success(
          "Profile saved successfully!"
        );
      }
    } catch (error) {
      console.error(
        "Failed to save profile:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to save profile"
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <DashboardLayout
        title="My Profile"
        subtitle="Manage your personal information and career profile."
      >
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">

            <div className="
              w-10 h-10
              border-4
              border-[var(--secondary)]
              border-t-[var(--primary)]
              rounded-full
              animate-spin
              mx-auto
            " />

            <p className="
              text-sm
              text-gray-500
              mt-4
            ">
              Loading your profile...
            </p>

          </div>
        </div>
      </DashboardLayout>
    );
  }

  const initials = (profile.fullName || "Student")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const sectionCards = [
    { number: "01", title: "Personal information", description: "Contact details and professional headline", icon: "01" },
    { number: "02", title: "Education", description: "Academic qualifications and institution", icon: "02" },
    { number: "03", title: "Experience", description: "Your work and practical experience", icon: "03" },
    { number: "04", title: "Projects", description: "Academic and personal projects", icon: "04" },
    { number: "05", title: "Skills", description: "Technical and professional strengths", icon: "05" },
    { number: "06", title: "Coding profiles", description: "Developer platforms and links", icon: "06" },
    { number: "07", title: "Resume", description: "Your current resume document", icon: "07" },
    { number: "08", title: "Target companies", description: "Organizations you want to work for", icon: "08" },
  ];

  return (
    <DashboardLayout
      title="My Profile"
      subtitle="Manage your personal information and career profile."
    >
      <div className="mx-auto max-w-7xl space-y-6 px-1 py-4 pb-28">
        <section className="overflow-hidden rounded-3xl border border-[#F1D5E0] bg-white shadow-[0_4px_20px_rgba(58,5,25,0.04)]">
          <div className="relative overflow-hidden bg-gradient-to-r from-[#3A0519] via-[#670D2F] to-[#A53860] px-6 py-7 text-white sm:px-8">
            <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border-[32px] border-white/10" />
            <div className="pointer-events-none absolute -bottom-28 right-1/3 h-52 w-52 rounded-full bg-[#EF88AD]/20 blur-2xl" />
            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F7C6D8]">Your professional identity</p>
                <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">My Profile</h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-white/75">Keep your experience, skills and career goals up to date in one place.</p>
              </div>
              <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-white/65">Profile workspace</p>
                <p className="mt-1 text-sm font-bold">Candidate details</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 px-5 py-6 sm:flex-row sm:items-center sm:px-8">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-[#FFF0F5] text-2xl font-extrabold text-[#670D2F] shadow-md">
              {profile.profileImage ? (
                <img src={profile.profileImage} alt={profile.fullName || "Profile"} className="h-full w-full object-cover" />
              ) : initials}
            </div>
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <h2 className="truncate text-xl font-extrabold text-[#3A0519]">{profile.fullName || "Your name"}</h2>
              <p className="mt-1 truncate text-sm text-gray-500">{profile.email || "Add your email address"}</p>
              <p className="mt-2 text-xs font-medium text-[#A53860]">{profile.headline || "Add a professional headline"}</p>
              <p className="mt-1 text-xs text-gray-500">{[profile.city, profile.state].filter(Boolean).join(", ") || "Add your location"}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 sm:justify-end">
              <span className="rounded-full bg-[#FFF0F5] px-3 py-1.5 text-[11px] font-bold text-[#670D2F]">Personal profile</span>
              <span className="rounded-full border border-[#F1D5E0] px-3 py-1.5 text-[11px] font-semibold text-gray-600">{profile.education?.length || 0} education record(s)</span>
            </div>
          </div>
        </section>

        {profile.profileImageFile && (
          <div className="flex flex-col gap-3 rounded-2xl border border-[#F1D5E0] bg-[#FFF7FA] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#A53860]"><FaCamera /></span>
              <div>
                <p className="text-sm font-bold text-[#3A0519]">New profile photo selected</p>
                <p className="mt-0.5 text-xs text-gray-500">Save your profile to upload this photo.</p>
              </div>
            </div>
            {uploadingImage && <span className="text-xs font-semibold text-[#670D2F]">Uploading photo...</span>}
          </div>
        )}

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {sectionCards.map((item) => (
            <div key={item.number} className="flex items-center gap-3 rounded-2xl border border-[#F1D5E0] bg-white p-4 shadow-[0_3px_14px_rgba(58,5,25,0.025)]">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-xs font-extrabold text-[#A53860]">{item.number}</span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#3A0519]">{item.title}</p>
                <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-gray-500">{item.description}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <div className="space-y-5">
            <ProfileSectionHeader title="Personal information" description="Your basic details and professional identity." />
            <PersonalInfo profile={profile} setProfile={setProfile} />
            <ProfileSectionHeader title="Education" description="Your academic qualifications and background." />
            <Education education={profile.education} setProfile={setProfile} />
            <ProfileSectionHeader title="Experience" description="Highlight your professional and practical experience." />
            <Experience experiences={profile.experiences} setProfile={setProfile} />
            <ProfileSectionHeader title="Projects" description="Showcase the projects you have worked on." />
            <Projects projects={profile.projects} setProfile={setProfile} />
          </div>
          <div className="space-y-5">
            <ProfileSectionHeader title="Skills" description="Highlight your technical and professional strengths." />
            <Skills skills={profile.skills} setProfile={setProfile} />
            <ProfileSectionHeader title="Coding profiles" description="Connect your developer and professional profiles." />
            <CodingProfiles codingProfiles={profile.codingProfiles} setProfile={setProfile} />
            <ProfileSectionHeader title="Resume" description="Manage the resume associated with your profile." />
            <ResumeSection />
            <ProfileSectionHeader title="Target companies" description="Keep your career goals and preferred employers visible." />
            <TargetCompanies targetCompanies={profile.targetCompanies} setProfile={setProfile} />
          </div>
        </section>

        <div className="sticky bottom-3 z-20 flex flex-col gap-3 rounded-2xl border border-[#E9C5D3] bg-white/95 p-4 shadow-[0_8px_30px_rgba(58,5,25,0.12)] backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-sm font-extrabold text-[#3A0519]">Ready to update your profile?</p>
            <p className="mt-1 text-xs text-gray-500">Save your latest information before leaving this page.</p>
          </div>
          <button
            onClick={handleSaveProfile}
            disabled={saving || uploadingImage}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#670D2F] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#3A0519] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FaSave />
            {uploadingImage ? "Uploading photo..." : saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}

// =====================================================
// PROFILE SECTION HEADER
// =====================================================

function ProfileSectionHeader({
  title,
  description,
}) {
  return (
    <div className="mb-5">

      <h2 className="
        text-xl
        font-bold
        text-[var(--text)]
      ">
        {title}
      </h2>

      <p className="
        text-sm
        text-gray-500
        mt-1
      ">
        {description}
      </p>

    </div>
  );
}

export default Profile;