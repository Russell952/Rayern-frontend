import styles from './barLoader.module.css'

const BAR_COLORS = ['#4f46e5', '#312e81', '#4f46e5', '#312e81', '#4f46e5']
const BAR_DURATIONS = [0.95, 1.2, 1.05, 1.3, 1.0]
const BAR_DELAYS = [0, 0.45, 0.2, 0.65, 0.35]

export default function BarLoader() {
  return (
    <span className={styles.loader} role="status" aria-label="Loading Rayern">
      {BAR_COLORS.map((color, index) => (
        <span
          key={`${color}-${index}`}
          className={styles.bar}
          style={{
            backgroundColor: color,
            animationDuration: `${BAR_DURATIONS[index]}s`,
            animationDelay: `${BAR_DELAYS[index]}s`,
          }}
        />
      ))}
    </span>
  )
}
