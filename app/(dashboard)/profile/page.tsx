"use client";

import { useState, useEffect, useRef } from "react";
import {
  User,
  Building2,
  Phone,
  Mail,
  Globe,
  Calendar,
  Clock,
  MapPin,
  Briefcase,
  Hash,
} from "lucide-react";
import { ProfileHeader, ProfileSection, ProfileSkeleton, PracticeCodeColorBadge } from "@/components";
import { useToast } from "@/components/ui/Toast";
import { userService } from "@/services/userService";
import { usePractices } from "@/hooks/usePractices";
import type { User as UserType, ApiErrorResponse } from "@/types";
import { AxiosError } from "axios";

const formatDate = (dateString: string | null) => {
  if (!dateString) return null;
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function ProfilePage() {
  const [user, setUser] = useState<UserType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const toast = useToast();
  const hasFetched = useRef(false);
  const { getPracticeColor } = usePractices();

  useEffect(() => {
    const fetchProfile = async () => {
      if (hasFetched.current) return;
      hasFetched.current = true;

      try {
        const data = await userService.getMe();
        setUser(data);
      } catch (error) {
        const axiosError = error as AxiosError<ApiErrorResponse>;
        const message = axiosError.response?.data?.message || "Failed to load profile";
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-400 text-sm">Failed to load profile</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
        <ProfileHeader user={user} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Personal Information */}
          <ProfileSection
            title="Personal Information"
            icon={User}
            fields={[
              { label: "First Name", value: user.given_name },
              { label: "Last Name", value: user.surname },
              { label: "Display Name", value: user.display_name },
              { label: "Preferred Language", value: user.preferred_language, icon: Globe },
            ]}
          />

          {/* Organization */}
          <ProfileSection
            title="Organization"
            icon={Building2}
            fields={[
              { label: "Job Title", value: user.job_title, icon: Briefcase },
              {
                label: "Practice",
                value: user.practice_code,
                icon: Building2,
                customRender: user.practice_code ? (
                  <PracticeCodeColorBadge
                    code={user.practice_code}
                    color={getPracticeColor(user.practice_code)}
                  />
                ) : (
                  <span className="text-xs text-gray-400 font-normal">Not set</span>
                )
              },
              { label: "Office Location", value: user.office_location, icon: MapPin },
              { label: "User Principal Name", value: user.user_principal_name, icon: Hash },
            ]}
          />

          {/* Contact Information */}
          <ProfileSection
            title="Contact Information"
            icon={Phone}
            fields={[
              { label: "Email", value: user.email, icon: Mail },
              { label: "Mobile Phone", value: user.mobile_phone, icon: Phone },
              { label: "Business Phone", value: user.business_phone, icon: Phone },
            ]}
          />

          {/* Account Activity */}
          <ProfileSection
            title="Account Activity"
            icon={Clock}
            fields={[
              { label: "Last Login", value: formatDate(user.last_login_at), icon: Clock },
              { label: "Login Count", value: user.login_count?.toString() || "0", icon: Hash },
              { label: "Profile Synced", value: formatDate(user.profile_synced_at), icon: Calendar },
              { label: "Account Created", value: formatDate(user.created_at), icon: Calendar },
            ]}
          />
        </div>
    </div>
  );
}
