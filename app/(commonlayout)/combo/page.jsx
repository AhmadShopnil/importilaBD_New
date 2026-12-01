import React from 'react'
import { getStoreCombos } from '@/lib/dataService'
import Image from 'next/image'
import Container from '@/components/Container'
import Link from 'next/link'

export const revalidate = 300

export default async function page() {
    const combos = await getStoreCombos()


    return (
        <section
            id="combos"
            className="
       py-6 md:py-10 min-h-screen
       
      "
        >
            <Container>

                {/* Header */}
                <div className="flex items-center justify-between  mb-4 px-0.5 ">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-semibold text-[#1C546D]  ">
                            All Combos
                        </h2>

                    </div>

                </div>

                {/* Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-1 md:gap-4">
                    {combos?.map((combo) => (
                        <div
                            key={combo?._id}
                            className="
                bg-white
                overflow-hidden
                shadow-md rounded-sm
                hover:shadow-2xl
                transition-all
                duration-300
                hover:-translate-y-1
                group pb-4 md:pb-6
               
              "
                        >
                            {/* Image */}
                            <div className="relative p-2 bg-linear-to-br from-muted to-white ">
                                <div className="relative w-full aspect-square  overflow-hidden">

                                    <Link
                                        href={`/combo/kids/${combo?.slug}`}
                                    >
                                        <Image
                                            src={combo?.featuredImage}
                                            alt={combo?.title}
                                            fill
                                            priority
                                            sizes="(max-width: 768px) 100vw, 50vw"
                                            className="object-cover transition-transform duration-500 group-hover:scale-105 rounded-sm"
                                        />
                                    </Link>

                                </div>
                            </div>

                            {/* Content */}
                            <div className="px-5">
                                <Link
                                    href={`/combo/kids/${combo?.slug}`}
                                    className="font-semibold text-base md:text-lg text-[#1C546D] ">
                                    {combo?.title}
                                </Link>

                                {/* Price  */}
                                <div className="flex items-center justify-between ">


                                    <Link
                                        href={`/combo/kids/${combo?.slug}`}
                                        className="cursor-pointer w-full py-2 mt-2 text-sm sm:text-base font-medium bg-[#34667B] rounded-md flex items-center justify-center text-white hover:scale-105 transition-transform shadow-md">
                                        Buy Now
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>


            </Container>
        </section>
    )
}


