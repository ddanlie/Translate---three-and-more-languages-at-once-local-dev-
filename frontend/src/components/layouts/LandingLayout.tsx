import { Outlet } from "react-router";
import Header from "@/src/components/layouts/Header";

export default function LandingLayout({routes}: {routes: {name: string, route: string}[]}) {
    return (
        <div className="flex flex-col min-h-screen">
            <Header routes={routes}/>

            <main className="flex-1">
                <Outlet />
            </main>
        </div>
    );
}