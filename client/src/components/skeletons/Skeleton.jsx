import "./Skeleton.css";

export function Skeleton({ width, height, radius, variant = "rect", className = "" }) {
  const style = {
    ...(width ? { width } : {}),
    ...(height ? { height } : {}),
    ...(radius ? { borderRadius: radius } : {}),
  };

  return (
    <span
      className={`skeleton-block skeleton-${variant}${className ? ` ${className}` : ""}`}
      style={style}
      aria-hidden="true"
    />
  );
}

export function SkeletonStatus({ children, className = "" }) {
  return (
    <div
      className={`skeleton-status${className ? ` ${className}` : ""}`}
      role="status"
      aria-busy="true"
    >
      <span className="skeleton-visually-hidden">Loading</span>
      {children}
    </div>
  );
}

export function TurfCardSkeleton() {
  return (
    <article className="skeleton-turf-card glass-card">
      <Skeleton className="skeleton-turf-image" />
      <div className="skeleton-turf-content">
        <Skeleton width="68%" height="1.5rem" variant="text" />
        <Skeleton width="52%" height="0.9rem" variant="text" />
        <Skeleton width="30%" height="1.7rem" radius="999px" />
        <Skeleton width="48%" height="1rem" variant="text" />
        <Skeleton width="100%" height="46px" radius="13px" />
      </div>
    </article>
  );
}

export function TurfGridSkeleton({ count = 6, className = "" }) {
  return (
    <SkeletonStatus className={`skeleton-turf-grid turf-grid${className ? ` ${className}` : ""}`}>
      {Array.from({ length: count }, (_, index) => (
        <TurfCardSkeleton key={index} />
      ))}
    </SkeletonStatus>
  );
}

export function TurfDetailsSkeleton() {
  return (
    <SkeletonStatus className="skeleton-details-page">
      <div className="skeleton-details-hero glass-card">
        <Skeleton className="skeleton-details-image" />
        <div className="skeleton-details-hero-copy">
          <Skeleton width="110px" height="0.8rem" variant="text" />
          <Skeleton width="72%" height="2.8rem" variant="text" />
          <Skeleton width="46%" height="1rem" variant="text" />
          <Skeleton width="145px" height="42px" radius="10px" />
        </div>
      </div>
      <div className="skeleton-details-content">
        <div className="skeleton-details-info">
          {[0, 1].map((item) => (
            <div className="glass-card skeleton-details-info-card" key={item}>
              <Skeleton width="42px" height="42px" radius="11px" />
              <div><Skeleton width="68px" height="0.7rem" variant="text" /><Skeleton width="150px" height="0.9rem" variant="text" /></div>
            </div>
          ))}
        </div>
        <div className="glass-card skeleton-details-booking">
          <Skeleton width="220px" height="1.5rem" variant="text" />
          <Skeleton width="72%" height="0.9rem" variant="text" />
          <Skeleton width="100%" height="48px" radius="12px" />
        </div>
        <div className="skeleton-details-reviews">
          <Skeleton width="180px" height="1.5rem" variant="text" />
          <ReviewListSkeleton count={2} />
        </div>
      </div>
    </SkeletonStatus>
  );
}

export function SlotChipsSkeleton({ count = 12 }) {
  return (
    <SkeletonStatus className="skeleton-slot-chips">
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} width="126px" height="42px" radius="10px" />
      ))}
    </SkeletonStatus>
  );
}

export function BookingPageSkeleton() {
  return (
    <SkeletonStatus className="skeleton-booking-page">
      <div className="skeleton-booking-wrapper">
        <div className="skeleton-booking-hero-wrap">
          <Skeleton className="skeleton-booking-hero" radius="22px" />
          <div className="skeleton-booking-hero-copy">
            <Skeleton width="58%" height="1.8rem" variant="text" />
            <Skeleton width="40%" height="0.9rem" variant="text" />
          </div>
        </div>
        <div className="skeleton-booking-columns">
          <div className="skeleton-booking-main">
            <div className="skeleton-booking-stats">
              {Array.from({ length: 3 }, (_, index) => (
                <div className="glass-card skeleton-booking-stat" key={index}>
                  <Skeleton width="42%" height="0.75rem" variant="text" />
                  <Skeleton width="65%" height="1rem" variant="text" />
                </div>
              ))}
            </div>
            <div className="glass-card skeleton-booking-owner">
              <Skeleton width="34%" height="0.8rem" variant="text" />
              <Skeleton width="52%" height="1rem" variant="text" />
            </div>
            <div className="glass-card skeleton-booking-section">
              <Skeleton width="135px" height="1rem" variant="text" />
              <Skeleton width="100%" height="48px" radius="10px" />
              <Skeleton width="150px" height="1rem" variant="text" />
              <SlotChipsSkeleton count={24} />
              <Skeleton width="150px" height="1rem" variant="text" />
              <Skeleton width="100%" height="48px" radius="10px" />
            </div>
          </div>
          <aside className="glass-card skeleton-booking-summary">
            <Skeleton width="62%" height="1.3rem" variant="text" />
            <Skeleton width="100%" height="0.9rem" variant="text" />
            <Skeleton width="100%" height="0.9rem" variant="text" />
            <Skeleton width="100%" height="0.9rem" variant="text" />
            <Skeleton width="100%" height="1px" />
            <Skeleton width="100%" height="1.2rem" variant="text" />
          </aside>
          <Skeleton width="100%" height="48px" radius="12px" className="skeleton-booking-pay" />
        </div>
      </div>
    </SkeletonStatus>
  );
}

export function BookingCardSkeleton() {
  return (
    <div className="booking-card skeleton-booking-card">
      <Skeleton className="booking-image-container" />
      <div className="booking-details">
        <Skeleton width="58%" height="1.6rem" variant="text" />
        <Skeleton width="36%" height="0.95rem" variant="text" />
        <Skeleton width="72%" height="0.95rem" variant="text" />
        <Skeleton width="44%" height="1rem" variant="text" />
        <Skeleton width="38%" height="2.5rem" radius="10px" />
      </div>
    </div>
  );
}

export function BookingListSkeleton({ count = 3 }) {
  return (
    <SkeletonStatus className="skeleton-booking-list">
      <div className="skeleton-bookings-header glass-card">
        <div><Skeleton width="100px" height="0.8rem" variant="text" /><Skeleton width="190px" height="2rem" variant="text" /></div>
        <Skeleton width="110px" height="42px" radius="12px" />
      </div>
      {Array.from({ length: count }, (_, index) => (
        <BookingCardSkeleton key={index} />
      ))}
    </SkeletonStatus>
  );
}

export function ProfileSkeleton() {
  return (
    <SkeletonStatus className="skeleton-profile-page">
      <div className="glass-card skeleton-profile-card">
        <div className="skeleton-profile-header">
          <Skeleton width="60px" height="60px" variant="circle" />
          <Skeleton width="145px" height="1.5rem" variant="text" />
          <Skeleton width="180px" height="0.9rem" variant="text" />
        </div>
        <div className="skeleton-profile-fields">
          {[0, 1, 2].map((item) => (
            <div key={item}>
              <Skeleton width="96px" height="0.75rem" variant="text" />
              <Skeleton width="100%" height="1rem" variant="text" />
            </div>
          ))}
          <Skeleton width="100%" height="44px" radius="8px" />
        </div>
      </div>
    </SkeletonStatus>
  );
}

export function ReviewListSkeleton({ count = 3 }) {
  return (
    <SkeletonStatus className="skeleton-review-list">
      {Array.from({ length: count }, (_, index) => (
        <article className="glass-card skeleton-review-card" key={index}>
          <Skeleton width="38%" height="1rem" variant="text" />
          <Skeleton width="28%" height="0.8rem" variant="text" />
          <Skeleton width="100%" height="0.9rem" variant="text" />
          <Skeleton width="74%" height="0.9rem" variant="text" />
        </article>
      ))}
    </SkeletonStatus>
  );
}

export function TableSkeleton({ rows = 6, columns = 5 }) {
  return (
    <SkeletonStatus className="skeleton-table-wrap">
      <div className="glass-card skeleton-table">
        <div
          className="skeleton-table-row skeleton-table-head"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }, (_, index) => (
            <Skeleton key={index} width="70%" height="0.75rem" variant="text" />
          ))}
        </div>
        {Array.from({ length: rows }, (_, row) => (
          <div
            className="skeleton-table-row"
            key={row}
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }, (_, column) => (
              <Skeleton key={column} width={column === 0 ? "78%" : "62%"} height="0.9rem" variant="text" />
            ))}
          </div>
        ))}
      </div>
    </SkeletonStatus>
  );
}

export function DashboardSkeleton() {
  return (
    <SkeletonStatus className="skeleton-dashboard">
      <div className="skeleton-dashboard-stats">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="glass-card skeleton-dashboard-stat" key={index}>
            <Skeleton width="42px" height="42px" radius="12px" />
            <div><Skeleton width="90px" height="0.8rem" variant="text" /><Skeleton width="72px" height="1.5rem" variant="text" /></div>
          </div>
        ))}
      </div>
      <div className="glass-card skeleton-dashboard-chart">
        <Skeleton width="190px" height="1.2rem" variant="text" />
        <Skeleton width="100%" height="180px" radius="12px" />
      </div>
      <TableSkeleton rows={5} columns={4} />
    </SkeletonStatus>
  );
}

export function AdminTurfPageSkeleton() {
  return (
    <SkeletonStatus className="skeleton-admin-turf-page">
      <div className="skeleton-admin-turf-header">
        <div>
          <Skeleton width="240px" height="2rem" variant="text" />
          <Skeleton width="185px" height="0.9rem" variant="text" />
        </div>
        <Skeleton width="150px" height="44px" radius="10px" />
      </div>
      <div className="skeleton-admin-turf-stats">
        {[0, 1, 2].map((item) => (
          <div className="glass-card" key={item}>
            <Skeleton width="76px" height="0.75rem" variant="text" />
            <Skeleton width="48px" height="1.6rem" variant="text" />
          </div>
        ))}
      </div>
      <div className="skeleton-admin-turf-grid">
        {Array.from({ length: 6 }, (_, index) => (
          <TurfCardSkeleton key={index} />
        ))}
      </div>
    </SkeletonStatus>
  );
}

export function FormSkeleton({ fields = 5 }) {
  return (
    <SkeletonStatus className="glass-card skeleton-form">
      {Array.from({ length: fields }, (_, index) => (
        <div className="skeleton-form-field" key={index}>
          <Skeleton width={`${32 + (index % 3) * 12}%`} height="0.8rem" variant="text" />
          <Skeleton width="100%" height="44px" radius="8px" />
        </div>
      ))}
      <Skeleton width="100%" height="46px" radius="10px" />
    </SkeletonStatus>
  );
}

export function ChatSkeleton() {
  return (
    <SkeletonStatus className="skeleton-chat">
      <div className="skeleton-chat-bubble glass-card">
        <Skeleton width="35%" height="0.75rem" variant="text" />
        <Skeleton width="88%" height="0.85rem" variant="text" />
        <Skeleton width="66%" height="0.85rem" variant="text" />
      </div>
    </SkeletonStatus>
  );
}

export function NavbarProfileSkeleton() {
  return (
    <SkeletonStatus className="skeleton-navbar-profile">
      <Skeleton width="30px" height="30px" variant="circle" />
      <Skeleton width="76px" height="0.85rem" radius="999px" />
    </SkeletonStatus>
  );
}

export function PageSkeleton() {
  return (
    <SkeletonStatus className="skeleton-generic-page">
      <Skeleton width="42%" height="2.2rem" variant="text" />
      <Skeleton width="68%" height="1rem" variant="text" />
      <TurfGridSkeleton count={3} />
      <TableSkeleton rows={4} columns={3} />
    </SkeletonStatus>
  );
}
