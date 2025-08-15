import Image from "next/image";
import Link from "next/link";

interface CtaProps {
    isLoggedIn: boolean;
}

const Cta = ({ isLoggedIn }: CtaProps) => {
    return (
        <section className={`cta-section ${!isLoggedIn ? 'cta-logged-out' : ''}`}>
            <div className="cta-badge">Your AI, Your Way.</div>
            <h2 className="text-3xl font-bold">
                Build Your Custom AI Voice Assistant For Your Website
            </h2>
            <p>Design an AI assistant tailored to your specific needs. Give it a name, define its role with an assistant type, choose its unique voice and conversational style, and provide detailed instructions to shape its personality and purpose. Allow visitors to your website to engage in natural voice conversations that bring your ideas to life.</p>
            <Image src="images/cta.svg" alt="cta" width={362} height={232} />
            <button className="btn-primary">
                <Image src="/icons/plus.svg" alt="plus" width={12} height={12}/>
                <Link href="/companions/new">
                    <p>Build a New Assistant</p>
                </Link>
            </button>
        </section>
    )
}
export default Cta
