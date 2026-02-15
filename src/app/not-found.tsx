import Link from 'next/link';
import { Shield, ArrowLeft } from 'lucide-react';

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F9AB00] to-[#FBBC04] shadow-lg shadow-[#F9AB00]/20 mb-6">
                <Shield className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">ページが見つかりません</h1>
            <p className="text-white/40 mb-6">お探しのページは存在しないか、移動された可能性があります。</p>
            <Link
                href="/"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F9AB00] to-[#FBBC04] text-white font-medium text-sm shadow-lg shadow-[#F9AB00]/20 hover:shadow-[#F9AB00]/40 transition-all hover:scale-105"
            >
                <ArrowLeft className="h-4 w-4" />
                ダッシュボードに戻る
            </Link>
        </div>
    );
}
