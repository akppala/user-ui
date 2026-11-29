import { useState } from 'react'

export function Tabs({ children }: any) {
    const [activeTab, setActiveTab] = useState(0);

    const handleTabClick = (index: number) => {
        setActiveTab(index);
    };

    return (
        <div className="tabs">
            <div className="tab-titles">
                {children.map((child: any, index: number) => (
                    <button
                        key={index}
                        className={`tab-title ${activeTab === index ? 'active' : ''}`}
                        onClick={() => handleTabClick(index)}
                    >
                        {child.props.title}
                    </button>
                ))}
            </div>
            <div className="tab-content">
                {children[activeTab]}
            </div>
        </div>
    );
}