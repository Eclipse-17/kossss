import { MathFormula } from '../components/MathFormula';

export function GuidePage() {
  return (
    <main className="flex-1 p-gutter-lg max-w-5xl w-full mx-auto flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Panduan &amp; Metodologi Matematis
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
          Memahami bagaimana metode pembobotan objektif Shannon Entropy berintegrasi dengan metode perankingan TOPSIS.
        </p>
      </div>

      {/* Method Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
        <article className="p-gutter-lg rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <div className="flex items-center gap-2 text-cyan-accent">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              functions
            </span>
            <h2 className="font-title text-title-lg">Apa itu Metode Entropy?</h2>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Diadaptasi dari teori informasi Claude Shannon, metode Entropy mengukur tingkat keragaman (dispersi) nilai suatu kriteria di seluruh alternatif. Semakin besar variasi nilai pada sebuah kriteria, semakin kecil entropinya (
            <MathFormula tex="E_j" />), sehingga bobot objektifnya (
            <MathFormula tex="W_j" />) semakin tinggi.
          </p>
          <div className="p-3 rounded-DEFAULT bg-light-surface-container dark:bg-dark-surface-container-lowest font-mono text-body-sm text-center">
            <MathFormula
              tex="E_j = -\frac{1}{\ln(m)} \sum_{i=1}^{m} P_{ij}\ln(P_{ij})"
              display
            />
          </div>
        </article>

        <article className="p-gutter-lg rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <div className="flex items-center gap-2 text-violet-accent">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              hub
            </span>
            <h2 className="font-title text-title-lg">Apa itu Metode TOPSIS?</h2>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <em>Technique for Order of Preference by Similarity to Ideal Solution</em>{' '}
            memilih alternatif terbaik yang memiliki jarak Euclidean terpendek menuju Solusi Ideal Positif (
            <MathFormula tex="A^+" />) dan jarak terjauh dari Solusi Ideal Negatif (
            <MathFormula tex="A^-" />).
          </p>
          <div className="p-3 rounded-DEFAULT bg-light-surface-container dark:bg-dark-surface-container-lowest font-mono text-body-sm text-center">
            <MathFormula
              tex="V_i = \frac{D_i^-}{D_i^+ + D_i^-}, \quad 0 \le V_i \le 1"
              display
            />
          </div>
        </article>
      </section>

      {/* How They Work Together & Step-by-step */}
      <section className="p-gutter-lg rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
          Cara Menggunakan Kalkulator
        </h2>
        <div className="flex flex-col gap-3">
          <details
            open
            className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container-high/50 border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <summary className="font-label text-label-lg cursor-pointer text-light-on-surface dark:text-dark-on-surface">
              1. Susun Matriks Keputusan di Halaman Input Data
            </summary>
            <p className="mt-2 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Tambahkan alternatif dan kriteria sesuai kebutuhan. Pilih tipe{' '}
              <strong>Benefit</strong> untuk kriteria yang ingin dimaksimalkan (mis. throughput, kualitas) atau{' '}
              <strong>Cost</strong> untuk kriteria yang ingin diminimalkan (mis. biaya, latensi). Pastikan seluruh nilai numerik bernilai positif (&gt; 0).
            </p>
          </details>
          <details className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container-high/50 border border-light-outline-variant dark:border-dark-outline-variant">
            <summary className="font-label text-label-lg cursor-pointer text-light-on-surface dark:text-dark-on-surface">
              2. Inspeksi Bobot Objektif di Halaman Entropy
            </summary>
            <p className="mt-2 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Tinjau matriks proporsi (<MathFormula tex="P_{ij}" />), matriks logaritma, nilai entropi (
              <MathFormula tex="E_j" />), derajat dispersi (<MathFormula tex="D_j" />), dan bobot akhir (
              <MathFormula tex="W_j" />) yang jumlah totalnya selalu sama dengan 1.0000.
            </p>
          </details>
          <details className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container-high/50 border border-light-outline-variant dark:border-dark-outline-variant">
            <summary className="font-label text-label-lg cursor-pointer text-light-on-surface dark:text-dark-on-surface">
              3. Evaluasi Jarak Ideal di Halaman TOPSIS &amp; Results
            </summary>
            <p className="mt-2 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Bobot <MathFormula tex="W_j" /> otomatis diteruskan ke matriks terbobot TOPSIS (
              <MathFormula tex="Y_{ij}" />) untuk mencari solusi ideal{' '}
              <MathFormula tex="A^+/A^-" />, jarak Euclidean{' '}
              <MathFormula tex="D^+/D^-" />, hingga menghasilkan peringkat akhir di halaman Results.
            </p>
          </details>
        </div>
      </section>
    </main>
  );
}
