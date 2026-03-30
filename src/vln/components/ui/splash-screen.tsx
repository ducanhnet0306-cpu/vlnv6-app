import React from 'react';
import SplashAnimation from './splash-animation';

interface Props {
    onReady?: () => void;
}

function SplashScreenBase({ onReady }: Props) {
    return <SplashAnimation onFinish={onReady ?? (() => { })} />;
}

export const SplashScreen = React.memo(SplashScreenBase);

