const timelines = [
  {
    id: "agenda-organisasi",
    title: "Keorganisasian",
    description:
      "Siklus dimulai pada September dan berlanjut hingga Oktober tahun berikutnya.",
    events: [
      { period: "September", activity: "Pendaftaran calon anggota baru" },
      { period: "Oktober", activity: "Pengenalan organisasi dan divisi" },
      { period: "Oktober", activity: "Wawancara 1 calon anggota baru" },
      {
        period: "November–Desember",
        activity: "Pelatihan elektronika, pemrograman, dan mekanik",
      },
      {
        period: "Januari",
        activity: "Family gathering bersama calon anggota baru",
      },
      {
        period: "Januari–Maret",
        activity: "Pengerjaan proyek calon anggota baru",
      },
      { period: "April", activity: "Wawancara 2 dan demo proyek" },
      { period: "Juni", activity: "Pelantikan calon anggota baru" },
      { period: "22 Juli", activity: "Perayaan HUT UKM Robotik PNP" },
      { period: "Agustus", activity: "Pelantikan DPH" },
      { period: "September", activity: "Rapat program kerja" },
      { period: "Oktober", activity: "Pelantikan baju bagi calon anggota" },
    ],
  },
  {
    id: "agenda-kri",
    title: "Lomba KRI · KRAI",
    description:
      "Riset dan pengembangan robot KRAI berlangsung sepanjang tahun.",
    events: [
      {
        period: "Sekitar Mei",
        activity: "Rilis panduan KRI dan pembukaan pendaftaran",
      },
      { period: "Juli (acuan 2025)", activity: "Kompetisi KRAI" },
      { period: "Setelah lomba", activity: "Evaluasi hasil lomba" },
    ],
  },
];

export function TimelineSection() {
  return (
    <section
      aria-labelledby="agenda-heading"
      className="bg-secondary/40 text-foreground py-16 sm:py-20 lg:py-24 border-t border-border transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2
          id="agenda-heading"
          className="font-display font-bold text-2xl sm:text-3xl md:text-4xl tracking-tight"
        >
          Agenda Tahunan UKM Robotik PNP
        </h2>

        <div className="mt-8 grid items-start gap-8 sm:mt-10 lg:grid-cols-[1.35fr_1fr]">
          {timelines.map(({ id, title, description, events }) => (
            <section
              key={id}
              aria-labelledby={id}
              className="min-w-0 rounded-xl border border-border bg-card px-5 sm:px-7"
            >
              <header className="py-5 sm:py-6">
                <h3
                  id={id}
                  className="font-display text-xl font-bold sm:text-2xl"
                >
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </header>
              <ol>
                {events.map(({ period, activity }) => (
                  <li
                    key={activity}
                    className="grid gap-1.5 border-t border-border py-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4"
                  >
                    <span className="text-sm font-semibold text-primary">
                      {period}
                    </span>
                    <span className="text-sm leading-relaxed">{activity}</span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
