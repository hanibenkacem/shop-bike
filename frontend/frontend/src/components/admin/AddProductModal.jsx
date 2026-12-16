import { useEffect, useMemo, useState } from "react";
import API from "../../api/axios";
import { showError, showSuccess } from "../../utils/dialog";

const emptyForm = {
  category_id: "",
  title: "",
  description: "",
  price: "",
  stock: "",
  brand: "",
  size: "",
  color: "",
};

export default function AddProductModal({ open, onClose, onSuccess, defaultCategoryId }) {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);

  const [images, setImages] = useState([]);
  // 1. New state to track the main image index
  const [mainImageIndex, setMainImageIndex] = useState(0); 
  const [loading, setLoading] = useState(false);
  const [video, setVideo] = useState(null);

  // create preview links only when the files change, not on every keystroke
  const imagePreviews = useMemo(() => images.map((file) => URL.createObjectURL(file)), [images]);
  const videoPreview = useMemo(() => (video ? URL.createObjectURL(video) : ""), [video]);
  useEffect(() => () => imagePreviews.forEach((url) => URL.revokeObjectURL(url)), [imagePreviews]);
  useEffect(() => () => { if (videoPreview) URL.revokeObjectURL(videoPreview); }, [videoPreview]);

  useEffect(() => {
    if (open) {
      fetchCategories();
      // preselect the category you are browsing
      setForm((prev) => ({ ...prev, category_id: defaultCategoryId || prev.category_id }));
    }
  }, [open]);

  const fetchCategories = async () => {
    try {
      const res = await API.get("/categories");
      setCategories(res.data);
    } catch (error) {
      console.error(error);
      showError(error, "تعذر تحميل الفئات");
    }
  };

  // closing clears the form for the next product
  const close = () => {
    setForm(emptyForm);
    setImages([]);
    setVideo(null);
    setMainImageIndex(0);
    onClose();
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImages = (e) => {
    // Convert FileList to Array so we can map through it for previews
    const selectedFiles = Array.from(e.target.files);
    setImages(selectedFiles);
    setMainImageIndex(0); // Reset to first image when new files are picked
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const formData = new FormData();

      for (const key in form) {
        formData.append(key, form[key]);
      }

      // 2. Append the main image index to the backend
      formData.append("mainImageIndex", mainImageIndex);

      for (let i = 0; i < images.length; i++) {
        formData.append("images", images[i]);
      }
      if (video) {
  formData.append("video", video);
}

      await API.post("/products", formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      onSuccess();
      close();
      showSuccess("تم إضافة المنتج بنجاح");
    } catch (error) {
      console.error(error);
      showError(error, "تعذر إضافة المنتج");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
          <h2>إضافة منتج</h2>
          <button type="button" onClick={close} style={closeBtn}>X</button>
        </div>

        <form onSubmit={handleSubmit}>
          <select name="category_id" value={form.category_id} onChange={handleChange} required style={inputStyle}>
            <option value="">اختر الفئة</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>

          <input type="text" name="title" placeholder="اسم الدراجة" value={form.title} onChange={handleChange} required style={inputStyle} />
          <textarea name="description" placeholder="الوصف" value={form.description} onChange={handleChange} rows="4" style={inputStyle} />
          <input type="number" name="price" placeholder="السعر" value={form.price} onChange={handleChange} required style={inputStyle} />
          <input 
  type="number" 
  name="stock" 
  placeholder="الكمية المتاحة" 
  value={form.stock} 
  onChange={handleChange} 
  required 
  style={inputStyle} 
/>
<input type="text" name="size" placeholder="المقاس" value={form.size} onChange={handleChange} style={inputStyle} />
<input type="text" name="color" placeholder="اللون" value={form.color} onChange={handleChange} style={inputStyle} />
          <input type="text" name="brand" placeholder="العلامة التجارية" value={form.brand} onChange={handleChange} style={inputStyle} />
          <label style={{ display: "block", marginBottom: "10px", fontWeight: "bold" }}>صور المنتج (اختر الصورة الرئيسية):</label>
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handleImages} style={{ marginBottom: "20px" }} />
<label style={{ display: "block", fontWeight: "bold", marginTop: "10px" }}>
  فيديو المنتج (اختياري):
</label>

<input
  type="file"
  accept="video/*"
  onChange={(e) => setVideo(e.target.files[0])}
  style={{ marginBottom: "20px" }}
/>
{video && (
  <div
    style={{
      marginBottom: "20px",
      border: "1px solid #ccc",
      borderRadius: "10px",
      overflow: "hidden",
      maxWidth: "250px"
    }}
  >
    <video
      src={videoPreview}
      controls
      muted
      style={{
        width: "100%",
        height: "180px",
        objectFit: "cover"
      }}
    />
  </div>
)}

          {/* 3. Preview Section */}
          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", 
            gap: "10px", 
            marginBottom: "20px" 
          }}>
            {images.map((file, index) => (
              <div 
                key={index} 
                onClick={() => setMainImageIndex(index)}
                style={{
                  cursor: "pointer",
                  position: "relative",
                  border: mainImageIndex === index ? "3px solid #007bff" : "1px solid #ccc",
                  borderRadius: "8px",
                  overflow: "hidden",
                  padding: "2px"
                }}
              >
                <img 
                  src={imagePreviews[index]} 
                  alt="preview" 
                  style={{ width: "100%", height: "80px", objectFit: "cover" }} 
                />
                {mainImageIndex === index && (
                  <div style={{
                    position: "absolute",
                    bottom: 0,
                    background: "#007bff",
                    color: "white",
                    width: "100%",
                    fontSize: "10px",
                    textAlign: "center"
                  }}>
                    الرئيسية
                  </div>
                )}
              </div>
            ))}
          </div>

          <button type="submit" disabled={loading} style={submitBtn}>
            {loading ? "جاري الإضافة..." : "إضافة المنتج"}
          </button>
        </form>
      </div>
    </div>
  );
}

const overlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  background: "rgba(0,0,0,0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000
};

const modalStyle = {
  background: "white",
  padding: "30px",
  borderRadius: "14px",
  width: "90%",
  maxWidth: "700px",
  maxHeight: "90vh",
  overflowY: "auto",
  boxSizing: "border-box",
  direction: "rtl"
};

const inputStyle = {
  width: "100%",
  padding: "14px",
  marginBottom: "15px",
  borderRadius: "8px",
  border: "1px solid #ccc",
  boxSizing: "border-box"
};

const submitBtn = {
  width: "100%",
  padding: "15px",
  background: "black",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer"
};

const closeBtn = {
  background: "red",
  color: "white",
  border: "none",
  borderRadius: "6px",
  padding: "5px 10px",
  cursor: "pointer"
};