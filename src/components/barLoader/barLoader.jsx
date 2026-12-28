import styles from './barLoader.module.css'

const BAR_COLORS = ['#4f46e5', '#3b82f6', '#0ea5e9', '#10b981']

export default function BarLoader() {
  return (
    <span className={styles.loader} role="status" aria-label="Loading Rayern">
      {BAR_COLORS.map((color, index) => (
        <span
          key={color}
          className={styles.bar}
          style={{
            backgroundColor: color,
            animationDelay: `${index * 0.12}s`,
          }}
        />
      ))}
    </span>
  )
}