import { useEffect, useState } from "react";
import { supabase } from "./supabase";

function Profile() {
  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [avatar, setAvatar] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    setUser(user);

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (error) {
      console.log(error);
    }

    if (data) {
      setFullName(data.full_name || "");
      setPhone(data.phone || "");
      setAddress(data.address || "");
      setAvatarUrl(data.avatar_url || "");
    }

    setLoading(false);
  }  async function uploadAvatar() {
    if (!avatar || !user) return avatarUrl;

    const fileExt = avatar.name.split(".").pop();
    const fileName = `${user.id}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(fileName, avatar, {
        upsert: true,
      });

    if (uploadError) {
      alert(uploadError.message);
      return avatarUrl;
    }

    const { data } = supabase.storage
      .from("avatars")
      .getPublicUrl(fileName);

    return data.publicUrl;
  }

  async function saveProfile(e) {
    e.preventDefault();

    if (!user) return;

    let imageUrl = avatarUrl;

    if (avatar) {
      imageUrl = await uploadAvatar();
      setAvatarUrl(imageUrl);
    }

    const { error } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        full_name: fullName,
        phone: phone,
        address: address,
        avatar_url: imageUrl,
      });

    if (error) {
      alert(error.message);
      return;
    }

    alert("✅ Profile saved successfully!");
  }

  if (loading) {
    return (
      <div style={{ padding: "30px" }}>
        <h2>Loading...</h2>
      </div>
    );
  }  return (
    <div className="max-w-3xl mx-auto p-8">

      <h1 className="text-4xl font-bold mb-8">
        👤 My Profile
      </h1>

      <form
        onSubmit={saveProfile}
        className="bg-white shadow-xl rounded-xl p-8 space-y-5"
      >

        <div className="flex justify-center">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Profile"
              className="w-36 h-36 rounded-full object-cover border-4 border-blue-500"
            />
          ) : (
            <div className="w-36 h-36 rounded-full bg-gray-300 flex items-center justify-center text-5xl">
              👤
            </div>
          )}
        </div>

        <div>
          <label className="font-bold">
            Profile Picture
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={(e) => setAvatar(e.target.files[0])}
            className="w-full border rounded-lg p-3 mt-2"
          />
        </div>

        <div>
          <label className="font-bold">
            Email
          </label>

          <input
            type="email"
            value={user?.email || ""}
            disabled
            className="w-full border rounded-lg p-3 bg-gray-100"
          />
        </div>

        <div>
          <label className="font-bold">
            Full Name
          </label>

          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="font-bold">
            Phone
          </label>

          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="font-bold">
            Address
          </label>

          <textarea
            rows="4"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border rounded-lg p-3"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold"
        >
          💾 Save Profile
        </button>

      </form>

    </div>
  );
}

export default Profile;