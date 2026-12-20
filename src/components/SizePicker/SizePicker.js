import styles from "./SizePicker.module.css";

// `name` must be different for each picker on the page.
export default function SizePicker({ name, sizes, value, onChange }) {
  return (
    <fieldset className={styles.picker}>
      <legend className={styles.legend}>Size</legend>
      <div className={styles.options}>
        {sizes.map((size) => (
          <label key={size} className={styles.option}>
            <input
              type="radio"
              name={name}
              value={size}
              checked={size === value}
              onChange={() => onChange(size)}
              className={styles.input}
            />
            <span className={styles.size}>{size}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
