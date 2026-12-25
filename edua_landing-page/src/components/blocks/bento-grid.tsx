import Bento3 from '@/components/blocks/bento-3'
import Bento11 from '@/components/blocks/bento-11'
import Bento41 from '@/components/blocks/bento-41'
import Bento22 from '@/components/blocks/bento-22'

export default function BentoGrid() {
  return (
    <section className="w-full min-h-[var(--rb-section-min-h,auto)] pt-4 pb-[clamp(60px,6.6vw,88px)] bg-white">
      <div className="mx-auto w-[min(1120px,calc(100%_-_48px))] max-[640px]:w-[calc(100%_-_36px)]">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:auto-rows-[minmax(340px,auto)] grid-flow-dense">
          <div>
            <Bento3 />
          </div>
          <div className="sm:col-span-2">
            <Bento11 />
          </div>
          <div className="sm:col-span-2">
            <Bento41 />
          </div>
          <div className="lg:col-start-3 lg:row-start-2">
            <Bento22 />
          </div>
        </div>
      </div>
    </section>
  )
}

