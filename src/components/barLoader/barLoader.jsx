import styles from './barLoader.module.css'

const BAR_COLORS = ['#4f46e5', '#312e81', '#4f46e5', '#312e81', '#4f46e5']

export default function BarLoader() {
  return (
    <span className={styles.loader} role="status" aria-label="Loading Rayern">
      {BAR_COLORS.map((color, index) => (
        <span
          key={`${color}-${index}`}
          className={styles.bar}
          style={{
            backgroundColor: color,
            animationDelay: `${(index % 2) * 0.55}s`,
          }}
        />
      ))}
    </span>
  )
}
