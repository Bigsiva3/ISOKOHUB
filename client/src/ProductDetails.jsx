import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { supabase } from "./supabase";
import { useCart } from "./context/CartContext";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    getUser();
    fetchProduct();
  }, []);

  async function getUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    setUser(user);
  }

  async function fetchProduct() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.log(error);
    } else {
      setProduct(data);
    }
  }

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Urashaka koko gusiba iki gicuruzwa?"
    );

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
    } else {
      alert("Igicuruzwa cyasibwe neza!");
      navigate("/products");
    }
  };

  const handleAddToCart = () => {
    addToCart(product);
    alert("🛒 Igicuruzwa cyongewe muri Cart!");
  };

  if (!product) {
    return <h2 style={{ textAlign: "center" }}>Loading...</h2>;
  }

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "40px auto",
        padding: "20px",
      }}
    >
      <Link to="/products">
        <button
          style={{
            marginBottom: "20px",
            padding: "10px 20px",
            cursor: "pointer",
          }}
        >
          ← Garuka
        </button>
      </Link>

      <img
        src={product.image_url}
        alt={product.name}
        style={{
          width: "100%",
          maxHeight: "500px",
          objectFit: "cover",
          borderRadius: "10px",
        }}
      />

      <h1>{product.name}</h1>

      <h2 style={{ color: "green" }}>
        {product.price} RWF
      </h2>

      <p
        style={{
          fontSize: "18px",
          lineHeight: "30px",
        }}
      >
        {product.description}
      </p>

      <button
        onClick={handleAddToCart}
        style={{
          background: "green",
          color: "white",
          padding: "12px 20px",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          marginTop: "20px",
        }}
      >
        🛒 Ongeramo muri Cart
      </button>

      {user && user.id === product.user_id && (
        <div
          style={{
            display: "flex",
            gap: "15px",
            marginTop: "20px",
          }}
        >
          <Link to={`/edit/${product.id}`}>
            <button
              style={{
                background: "#2563eb",
                color: "white",
                padding: "12px 20px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              ✏️ Edit Product
            </button>
          </Link>

          <button
            onClick={handleDelete}
            style={{
              background: "red",
              color: "white",
              padding: "12px 20px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            🗑️ Delete Product
          </button>
        </div>
      )}
    </div>
  );
}

export default ProductDetails;