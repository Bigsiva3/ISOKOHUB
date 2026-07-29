import { useState } from "react";
import { supabase } from "./supabase";

function AddProduct() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        alert("Banza winjire muri account.");
        setLoading(false);
        return;
      }

      if (!image) {
        alert("Hitamo ifoto.");
        setLoading(false);
        return;
      }

      if (!category) {
        alert("Hitamo category.");
        setLoading(false);
        return;
      }

      const extension = image.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .substring(2)}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("products")
        .upload(fileName, image);

      if (uploadError) {
        alert(uploadError.message);
        setLoading(false);
        return;
      }

      const { data } = supabase.storage
        .from("products")
        .getPublicUrl(fileName);

      const image_url = data.publicUrl;

      const { error } = await supabase
        .from("products")
        .insert([
          {
            name,
            price: Number(price),
            category,
            description,
            image_url,
            user_id: user.id,
          },
        ]);

      if (error) {
        alert(error.message);
        setLoading(false);
        return;
      }

      alert("✅ Igicuruzwa cyabitswe neza!");

      setName("");
      setPrice("");
      setCategory("");
      setDescription("");
      setImage(null);

      // Gusiba file input
      document.getElementById("imageInput").value = "";
    } catch (err) {
      console.log(err);
      alert("Habaye ikibazo.");
    }

    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8 text-center">
        Ongeraho Igicuruzwa
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">

        <input
          type="text"
          placeholder="Izina ry'igicuruzwa"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border rounded-lg p-3"
          required
        />

        <input
          type="number"
          placeholder="Igiciro (RWF)"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-full border rounded-lg p-3"
          required
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full border rounded-lg p-3"
          required
        >
          <option value="">Hitamo Category</option>
          <option value="Telephone">📱 Telephone</option>
          <option value="Computer">💻 Computer</option>
          <option value="Imodoka">🚗 Imodoka</option>
          <option value="Moto">🏍️ Moto</option>
          <option value="Inzu">🏠 Inzu</option>
          <option value="Ibikoresho byo mu rugo">🪑 Ibikoresho byo mu rugo</option>
          <option value="Imyenda">👕 Imyenda</option>
          <option value="Ibindi">📦 Ibindi</option>
        </select>

        <textarea
          placeholder="Sobanura igicuruzwa"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border rounded-lg p-3 h-32"
          required
        />

        <input
          id="imageInput"
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
          className="w-full"
          required
        />

        {image && (
          <img
            src={URL.createObjectURL(image)}
            alt="Preview"
            className="w-48 rounded-lg border"
          />
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "Uploading..." : "📤 Ohereza Igicuruzwa"}
        </button>

      </form>
    </div>
  );
}

export default AddProduct;