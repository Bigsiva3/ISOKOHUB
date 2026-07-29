import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "./supabase";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    fetchProduct();
  }, []);

  async function fetchProduct() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single();

    if (!error) {
      setName(data.name);
      setPrice(data.price);
      setDescription(data.description);
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault();

    const { error } = await supabase
      .from("products")
      .update({
        name,
        price,
        description,
      })
      .eq("id", id);

    if (error) {
      alert(error.message);
    } else {
      alert("Igicuruzwa cyavuguruwe neza!");
      navigate(`/product/${id}`);
    }
  };

  return (
    <div style={{ maxWidth: "600px", margin: "40px auto" }}>
      <h1>Edit Product</h1>

      <form onSubmit={handleUpdate}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Izina"
          style={{ width: "100%", padding: "10px", marginBottom: "15px" }}
        />

        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Igiciro"
          style={{ width: "100%", padding: "10px", marginBottom: "15px" }}
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          style={{
            width: "100%",
            height: "120px",
            padding: "10px",
            marginBottom: "15px",
          }}
        />

        <button
          type="submit"
          style={{
            background: "green",
            color: "white",
            padding: "12px 20px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Save Changes
        </button>
      </form>
    </div>
  );
}

export default EditProduct;