'use client';

import { motion } from 'framer-motion';

// Short mission statement between the hero and the Pathway section.
const HomeIntro = () => {
    return (
        <section className="bg-white py-16 lg:py-24 px-6">
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.5 }}
                className="container mx-auto max-w-4xl text-center"
            >
                <h2 className="text-2xl lg:text-4xl font-semibold text-slate-900 leading-snug tracking-tight mb-6 lg:mb-8">
                    We've helped thousands of families on their path to homeownership with the Pathway Program.
                </h2>
                <p className="text-base lg:text-xl text-slate-600 leading-relaxed max-w-3xl mx-auto">
                    Berry Rock Homes creates homeowners responsibly and helps families move from renting to readiness, from uncertainty to stability, and from monthly payments to lasting ownership.
                </p>
            </motion.div>
        </section>
    );
};

export default HomeIntro;
