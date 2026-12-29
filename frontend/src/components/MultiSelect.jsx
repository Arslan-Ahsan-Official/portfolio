import Select from "react-select";

export default function MultiSelect({ label, options, selected, onChange }) {
  const formattedOptions = options.map((option) => ({
    value: option,
    label: option,
  }));

  const selectedOptions = (selected || []).map((option) => ({
    value: option,
    label: option,
  }));

  return (
    <div className="form-group">
      <label>{label}</label>

      <Select
        isMulti
        options={formattedOptions}
        value={selectedOptions}
        onChange={(items) => onChange(items ? items.map((item) => item.value) : [])}
        placeholder={`Select ${label.toLowerCase()}...`}
        closeMenuOnSelect={false}
        isClearable
        classNamePrefix="dark-select"
        styles={{
          control: (base, state) => ({
            ...base,
            minHeight: 46,
            borderRadius: 10,
            backgroundColor: "#111a2d",
            borderColor: state.isFocused ? "#6e7cff" : "#26334b",
            boxShadow: state.isFocused ? "0 0 0 3px rgba(110,124,255,.13)" : "none",
            cursor: "pointer",
          }),
          valueContainer: (base) => ({ ...base, padding: "5px 10px" }),
          input: (base) => ({ ...base, color: "#eaf0ff" }),
          placeholder: (base) => ({ ...base, color: "#73819d", fontSize: 13 }),
          menu: (base) => ({
            ...base,
            backgroundColor: "#111a2d",
            border: "1px solid #26334b",
            zIndex: 100,
          }),
          option: (base, state) => ({
            ...base,
            backgroundColor: state.isSelected
              ? "#5c65e8"
              : state.isFocused
                ? "#1b2941"
                : "#111a2d",
            color: "#eaf0ff",
            fontSize: 13,
            cursor: "pointer",
          }),
          multiValue: (base) => ({
            ...base,
            backgroundColor: "rgba(104,117,255,.17)",
            border: "1px solid rgba(104,117,255,.22)",
            borderRadius: 6,
          }),
          multiValueLabel: (base) => ({ ...base, color: "#bfc7ff", fontSize: 11 }),
          multiValueRemove: (base) => ({
            ...base,
            color: "#bfc7ff",
            ":hover": { backgroundColor: "#626de8", color: "#fff" },
          }),
        }}
      />
    </div>
  );
}
